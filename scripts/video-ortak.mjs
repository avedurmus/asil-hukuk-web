/** Günlük video betiklerinin ortak parçaları (bkz. docs/video.md). */
import fs from "node:fs";
import path from "node:path";

export const ROOT = process.cwd();
export const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "video.json"), "utf8"));
export const VIDEO_DIR = path.join(ROOT, "content", "video");
export const PUBLIC_DIR = path.join(ROOT, "public", "video");
const ARTICLE_DIR = path.join(ROOT, "content", "makaleler");
const LEDGER = path.join(VIDEO_DIR, "kota.json");

export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());

export function fail(message) {
    console.error(`✗ ${message}`);
    process.exit(1);
}

export const videoFile = (date) => path.join(VIDEO_DIR, `${date}.json`);

export function readVideo(date) {
    const file = videoFile(date);
    if (!fs.existsSync(file)) fail(`video dosyası yok: content/video/${date}.json`);
    return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function readArticle(video) {
    const file = path.join(ARTICLE_DIR, `${video.dateISO}-${video.articleId}.json`);
    return fs.existsSync(file) ? { file, post: JSON.parse(fs.readFileSync(file, "utf8")) } : null;
}

/** Seslendirilecek tam metin; sahneler arasında kısa duraklama vardır. */
export const fullScript = (video) => video.scenes.map((s) => s.text.trim()).join("\n\n[pause] ");

/** ElevenLabs kota döngüsünün (her ayın 8'i) ilk günü. */
export function cycleStart(date) {
    const [y, m, d] = date.split("-").map(Number);
    const start = d >= CONFIG.butce.donguGunu ? new Date(Date.UTC(y, m - 1, CONFIG.butce.donguGunu)) : new Date(Date.UTC(y, m - 2, CONFIG.butce.donguGunu));
    return start.toISOString().slice(0, 10);
}

export const readLedger = () => (fs.existsSync(LEDGER) ? JSON.parse(fs.readFileSync(LEDGER, "utf8")) : []);

/** Seslendirme defteri: yalnızca son iki döngünün kayıtları tutulur. */
export function addToLedger(date, characters) {
    const previous = new Date(`${cycleStart(date)}T00:00:00Z`);
    previous.setUTCMonth(previous.getUTCMonth() - 1);
    const rows = [...readLedger(), { date, characters }].filter((r) => r.date >= previous.toISOString().slice(0, 10));
    fs.writeFileSync(LEDGER, `${JSON.stringify(rows, null, 4)}\n`);
}

export function budget(date) {
    const start = cycleStart(date);
    const rows = readLedger().filter((r) => r.date >= start && r.date <= date);
    const used = rows.reduce((n, r) => n + r.characters, 0);
    return { start, used, limit: CONFIG.butce.aylikKarakter, left: CONFIG.butce.aylikKarakter - used, triesToday: rows.filter((r) => r.date === date).length };
}
