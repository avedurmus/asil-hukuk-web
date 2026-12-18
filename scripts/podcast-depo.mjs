/**
 * Podcast ses dosyalarının deposu: GitHub Releases.
 *
 * Ses dosyaları Vercel yayınına girmez. Her yılın bölümleri bu deponun
 * `podcast-<YYYY>` adlı sürümüne (release) `<YYYY-MM-DD>.mp3` adıyla eklenir.
 * Sitedeki adres değişmez: `https://asilhukuk.net/podcast/<tarih>.mp3`,
 * next.config.js'teki yönlendirmeyle bu dosyaya gider (bkz. docs/podcast.md).
 *
 * GitHub ile `gh api` üzerinden konuşur; ayrı bir anahtar gerekmez. Yükleme
 * uploads.github.com'a gider; bulut ortamının ağ ayarlarında bu alan adı izinli olmalıdır.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "podcast.json"), "utf8"));
const STORAGE = CONFIG.audioStorage ?? {};
export const REPO = STORAGE.repo || "avedurmus/asil-hukuk-web";
const TAG_PREFIX = STORAGE.tagPrefix || "podcast-";

/** Seslendirme betiğinin ürettiği dosyaların yerel önbelleği (git'e girmez). */
export const LOCAL_DIR = path.join(ROOT, ".podcast");

export const releaseTag = (date) => `${TAG_PREFIX}${date.slice(0, 4)}`;
export const assetName = (date) => `${date}.mp3`;
/** Bölüm dosyasına yazılan, sitede ve e-postada kullanılan kalıcı adres. */
export const publicPath = (date) => `/podcast/${date}.mp3`;
/** Dosyanın GitHub'daki indirme adresi (yönlendirmenin hedefi). */
export const downloadUrl = (date) => `https://github.com/${REPO}/releases/download/${releaseTag(date)}/${assetName(date)}`;

/** Sabit bit hızlı MP3 (ör. mp3_44100_64 → 64 kbps) için süre = bayt × 8 / bit hızı. */
export function durationFromBytes(bytes) {
    const kbps = Number((CONFIG.elevenlabs?.outputFormat || "mp3_44100_64").split("_")[2]) || 64;
    return Math.round((bytes * 8) / (kbps * 1000));
}

/** `gh api` çağrısı. Başarısızsa { ok: false, status, message } döner. */
function gh(args, { input } = {}) {
    const res = spawnSync("gh", ["api", ...args], { encoding: input ? undefined : "utf8", input, maxBuffer: 64 * 1024 * 1024 });
    if (res.error) return { ok: false, status: 0, message: `gh çalıştırılamadı: ${res.error.message}` };
    const stdout = Buffer.isBuffer(res.stdout) ? res.stdout.toString("utf8") : res.stdout;
    const stderr = Buffer.isBuffer(res.stderr) ? res.stderr.toString("utf8") : res.stderr;
    if (res.status !== 0) {
        const status = Number(stderr.match(/HTTP (\d{3})/)?.[1] ?? 0);
        return { ok: false, status, message: (stderr || stdout).trim().slice(0, 500) };
    }
    try {
        return { ok: true, data: stdout.trim() ? JSON.parse(stdout) : null };
    } catch {
        return { ok: true, data: stdout };
    }
}

/** Yılın sürümünü getirir; yoksa `create` ile oluşturur. Bulunamazsa null. */
export function getRelease(tag, { create = false } = {}) {
    const found = gh([`repos/${REPO}/releases/tags/${tag}`]);
    if (found.ok) return found.data;
    if (found.status !== 404) throw new Error(`GitHub sürümü okunamadı (${tag}): ${found.message}`);
    if (!create) return null;
    const year = tag.slice(TAG_PREFIX.length);
    const created = gh([
        "-X", "POST", `repos/${REPO}/releases`,
        "-f", `tag_name=${tag}`,
        "-f", `name=Podcast ses arşivi ${year}`,
        "-f", `body=${CONFIG.podcastName ?? "Podcast"} bölümlerinin ses dosyaları (${year}). Sitedeki oynatıcılar ve https://asilhukuk.net/podcast/<tarih>.mp3 bağlantıları buradaki dosyaları kullanır; dosyaları silmeyin. Bkz. docs/podcast.md.`,
        "-f", "make_latest=false",
    ]);
    if (!created.ok) throw new Error(`GitHub sürümü oluşturulamadı (${tag}): ${created.message}`);
    return created.data;
}

/** Sürümdeki tüm dosyalar (sayfalı). */
export function listAssets(release) {
    const assets = [];
    for (let page = 1; ; page++) {
        const res = gh([`repos/${REPO}/releases/${release.id}/assets?per_page=100&page=${page}`]);
        if (!res.ok) throw new Error(`Sürüm dosyaları okunamadı: ${res.message}`);
        assets.push(...res.data);
        if (res.data.length < 100) return assets;
    }
}

/** Bir günün ses dosyası GitHub'da var mı? Varsa dosya bilgisi, yoksa null. */
export function findAsset(date) {
    const release = getRelease(releaseTag(date));
    if (!release) return null;
    return listAssets(release).find((a) => a.name === assetName(date) && a.state === "uploaded") ?? null;
}

/**
 * Ses dosyasını yılın sürümüne yükler. Aynı adla ve aynı boyutta dosya zaten
 * varsa yeniden yüklemez; farklıysa yalnızca `force` ile değiştirir.
 */
export function uploadAudio(date, file, { force = false } = {}) {
    const bytes = fs.readFileSync(file);
    const release = getRelease(releaseTag(date), { create: true });
    const existing = listAssets(release).find((a) => a.name === assetName(date));
    if (existing && existing.state === "uploaded" && existing.size === bytes.length && !force) {
        return { asset: existing, skipped: true };
    }
    if (existing) {
        if (existing.state === "uploaded" && !force) {
            throw new Error(`GitHub'da ${assetName(date)} farklı bir dosya olarak zaten var (${existing.size} bayt); değiştirmek için --force`);
        }
        const del = gh(["-X", "DELETE", `repos/${REPO}/releases/assets/${existing.id}`]);
        if (!del.ok) throw new Error(`Eski dosya silinemedi: ${del.message}`);
    }
    const up = gh(
        [
            "-X", "POST",
            `https://uploads.github.com/repos/${REPO}/releases/${release.id}/assets?name=${encodeURIComponent(assetName(date))}`,
            "-H", "Content-Type: audio/mpeg",
            "--input", "-",
        ],
        { input: bytes },
    );
    if (!up.ok) {
        const hint = up.status === 403 || /proxy|host|tunnel/i.test(up.message)
            ? " Bulut ortamının ağ ayarlarında uploads.github.com izinli olmalı."
            : "";
        throw new Error(`GitHub'a yüklenemedi (${assetName(date)}): ${up.message}${hint}`);
    }
    if (up.data?.size !== bytes.length) throw new Error(`Yüklenen dosyanın boyutu tutmuyor (${up.data?.size} ≠ ${bytes.length})`);
    return { asset: up.data, skipped: false };
}
