#!/usr/bin/env node
/**
 * Podcast ses dosyalarını GitHub'daki `podcast-<YYYY>` sürümlerine yükler
 * (bkz. scripts/podcast-depo.mjs, docs/podcast.md).
 *
 * Kullanım:
 *   npm run podcast:yukle -- 2026-12-18
 *       .podcast/2026-12-18.mp3 dosyasını yükler ve bölüm dosyasına "audio" ve
 *       "durationSec" alanlarını yazar. Seslendirme betiği yüklemede hata
 *       verdiyse sesi yeniden üretmeden bu komutla tekrar denenir.
 *   npm run podcast:yukle -- --tasi
 *       Bir kerelik taşıma: eskiden depoda duran public/podcast/*.mp3 dosyalarının
 *       hepsini yükler ve GitHub'daki kopyanın boyutunu doğrular. Dosyalar
 *       çalışma dizininde yoksa git geçmişinden (onları ekleyen son commit'ten) okunur.
 *   --force  GitHub'da farklı boyutta aynı adlı dosya varsa değiştirir.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { LOCAL_DIR, durationFromBytes, downloadUrl, publicPath, uploadAudio } from "./podcast-depo.mjs";

const ROOT = process.cwd();
const args = process.argv.slice(2);
const force = args.includes("--force");
const migrate = args.includes("--tasi");
const dates = args.filter((a) => /^\d{4}-\d{2}-\d{2}$/.test(a));
const LEGACY_DIR = path.join(ROOT, "public", "podcast");

const LEGACY_FILE = /^\d{4}-\d{2}-\d{2}\.mp3$/;

/** Taşınacak eski dosyalar: çalışma dizininde yoksa git geçmişinden geçici bir klasöre çıkarılır. */
function legacyJobs() {
    const onDisk = fs.existsSync(LEGACY_DIR) ? fs.readdirSync(LEGACY_DIR).filter((f) => LEGACY_FILE.test(f)) : [];
    if (onDisk.length) return onDisk.sort().map((f) => ({ date: f.slice(0, 10), file: path.join(LEGACY_DIR, f) }));
    const git = (...a) => execFileSync("git", a, { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
    const ref = git("log", "-1", "--format=%H", "--diff-filter=A", "--", "public/podcast/*.mp3").toString().trim();
    if (!ref) return [];
    const names = git("ls-tree", "--name-only", ref, "public/podcast/").toString().split("\n").map((f) => path.basename(f)).filter((f) => LEGACY_FILE.test(f));
    const tmp = path.join(LOCAL_DIR, "tasima");
    fs.mkdirSync(tmp, { recursive: true });
    console.log(`public/podcast dosyaları git geçmişinden okunuyor (${ref.slice(0, 7)}, ${names.length} dosya)`);
    return names.sort().map((f) => {
        const file = path.join(tmp, f);
        if (!fs.existsSync(file)) fs.writeFileSync(file, git("show", `${ref}:public/podcast/${f}`));
        return { date: f.slice(0, 10), file };
    });
}

const jobs = migrate ? legacyJobs() : dates.map((date) => ({ date, file: path.join(LOCAL_DIR, `${date}.mp3`) }));

if (!jobs.length) {
    console.error(migrate ? "Taşınacak eski ses dosyası bulunamadı (public/podcast ve git geçmişi)." : "Kullanım: npm run podcast:yukle -- <YYYY-MM-DD> [--force]  |  npm run podcast:yukle -- --tasi");
    process.exit(migrate ? 0 : 1);
}

let failed = 0;
for (const { date, file } of jobs) {
    const rel = path.relative(ROOT, file);
    if (!fs.existsSync(file)) {
        console.error(`✗ ${date}: ses dosyası yok (${rel})`);
        failed++;
        continue;
    }
    try {
        const { skipped } = uploadAudio(date, file, { force });
        console.log(`✓ ${date}: ${skipped ? "GitHub'da zaten var" : "yüklendi"} → ${downloadUrl(date)}`);
    } catch (error) {
        console.error(`✗ ${date}: ${error.message}`);
        failed++;
        continue;
    }

    // Bölüm dosyasında ses alanları yoksa ekle (taşımada zaten vardır).
    const episodeFile = path.join(ROOT, "content", "podcast", `${date}.json`);
    if (fs.existsSync(episodeFile)) {
        const episode = JSON.parse(fs.readFileSync(episodeFile, "utf8"));
        if (episode.audio !== publicPath(date) || !episode.durationSec) {
            const updated = { ...episode, audio: publicPath(date), durationSec: episode.durationSec || durationFromBytes(fs.statSync(file).size) };
            fs.writeFileSync(episodeFile, `${JSON.stringify(updated, null, 4)}\n`);
            console.log(`  ${path.relative(ROOT, episodeFile)} güncellendi`);
        }
    }
}

if (failed) {
    console.error(`\n${failed} dosya yüklenemedi.`);
    process.exit(1);
}
console.log(`\n${jobs.length} dosya GitHub'da.`);
