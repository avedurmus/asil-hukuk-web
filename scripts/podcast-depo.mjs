/**
 * Podcast ses dosyalarının deposu: Vercel Blob (herkese açık depo).
 *
 * Ses dosyaları Vercel yayınına girmez. Her bölüm Blob deposuna
 * `podcast/<YYYY-MM-DD>.mp3` adıyla yüklenir. Sitedeki adres değişmez:
 * `https://asilhukuk.net/podcast/<tarih>.mp3`, next.config.js'teki
 * yönlendirmeyle Blob'daki dosyaya gider (bkz. docs/podcast.md).
 *
 * Ayarlar: data/podcast.json → audioStorage.baseUrl (Blob deposunun herkese açık
 * adresi, ör. https://abc123.public.blob.vercel-storage.com).
 * Anahtar: BLOB_READ_WRITE_TOKEN ortam değişkeni. Bulut oturumlarında anahtar ağ
 * vekili tarafından vercel.com isteklerine eklenir; bu durumda değişken gerekmez.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "podcast.json"), "utf8"));
const STORAGE = CONFIG.audioStorage ?? {};
export const BASE_URL = (STORAGE.baseUrl || "").replace(/\/+$/, "");
const PREFIX = STORAGE.pathPrefix ?? "podcast/";
// @vercel/blob SDK'sının kullandığı HTTP API (sürüm 13). Test için VERCEL_BLOB_API_URL ile değiştirilebilir.
const API = process.env.VERCEL_BLOB_API_URL || "https://vercel.com/api/blob";
const API_VERSION = "13";

/** Seslendirme betiğinin ürettiği dosyaların yerel önbelleği (git'e girmez). */
export const LOCAL_DIR = path.join(ROOT, ".podcast");

export const blobPathname = (date) => `${PREFIX}${date}.mp3`;
/** Bölüm dosyasına yazılan, sitede ve e-postada kullanılan kalıcı adres. */
export const publicPath = (date) => `/podcast/${date}.mp3`;
/** Dosyanın Blob'daki adresi (yönlendirmenin hedefi). */
export const blobUrl = (date) => `${BASE_URL}/${blobPathname(date)}`;

/**
 * Node'un yerleşik fetch'i HTTPS_PROXY'yi ancak NODE_USE_ENV_PROXY=1 ile kullanır.
 * Gerekirse betiği bu ayarla yeniden başlatır; betiklerin en başında çağrılmalıdır.
 */
export function ensureProxy() {
    if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) {
        const child = spawnSync(process.execPath, ["--disable-warning=UNDICI-EHPA", ...process.argv.slice(1)], {
            stdio: "inherit",
            env: { ...process.env, NODE_USE_ENV_PROXY: "1" },
        });
        process.exit(child.status ?? 1);
    }
}

/** Sabit bit hızlı MP3 (ör. mp3_44100_64 → 64 kbps) için süre = bayt × 8 / bit hızı. */
export function durationFromBytes(bytes) {
    const kbps = Number((CONFIG.elevenlabs?.outputFormat || "mp3_44100_64").split("_")[2]) || 64;
    return Math.round((bytes * 8) / (kbps * 1000));
}

function assertConfigured() {
    if (!/^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/.test(BASE_URL)) {
        throw new Error(
            "data/podcast.json → audioStorage.baseUrl boş veya hatalı. Vercel → Storage → Blob deposu sayfasındaki " +
                '"Base URL" değerini yazın (ör. https://abc123.public.blob.vercel-storage.com).',
        );
    }
}

/** Blob API isteği. */
async function request(query, init = {}) {
    assertConfigured();
    const storeId = new URL(BASE_URL).hostname.split(".")[0];
    let res;
    for (let attempt = 1; ; attempt++) {
        try {
            res = await fetch(`${API}${query}`, {
                ...init,
                headers: {
                    // Bulut oturumunda gerçek anahtar ağ vekili tarafından bu başlığın yerine konur.
                    authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN || `vercel_blob_rw_${storeId}_vekil-tarafindan-eklenir`}`,
                    "x-api-version": API_VERSION,
                    "x-vercel-blob-store-id": storeId,
                    ...init.headers,
                },
            });
        } catch (error) {
            if (attempt < 3) continue;
            throw new Error(`Vercel Blob'a bağlanılamadı (${error.cause?.code ?? error.message}). Ağ ayarlarında vercel.com izinli olmalı.`);
        }
        if ((res.status === 429 || res.status >= 500) && attempt < 3) {
            await new Promise((r) => setTimeout(r, attempt * 3000));
            continue;
        }
        return res;
    }
}

async function errorText(res) {
    const detail = (await res.text()).slice(0, 400);
    if (res.status === 401 || res.status === 403) {
        if (/proxy|host|tunnel/i.test(detail)) return `ağ vekili vercel.com'a izin vermiyor (${res.status}). ${detail}`;
        return `Blob anahtarı eksik veya geçersiz (${res.status}). ${detail}`;
    }
    return `Vercel Blob hatası ${res.status}: ${detail}`;
}

/** Bir günün ses dosyası Blob'da var mı? Varsa { size, contentType, ... }, yoksa null. */
export async function findAudio(date) {
    const res = await request(`?${new URLSearchParams({ url: blobUrl(date) })}`, { method: "GET" });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(await errorText(res));
    return res.json();
}

/**
 * Ses dosyasını Blob'a yükler. Aynı adla ve aynı boyutta dosya zaten varsa
 * yeniden yüklemez; farklıysa yalnızca `force` ile değiştirir.
 */
export async function uploadAudio(date, file, { force = false } = {}) {
    const bytes = fs.readFileSync(file);
    const existing = await findAudio(date);
    if (existing && existing.size === bytes.length && !force) return { url: blobUrl(date), skipped: true };
    if (existing && !force) {
        throw new Error(`Blob'da ${blobPathname(date)} farklı bir dosya olarak zaten var (${existing.size} bayt); değiştirmek için --force`);
    }
    const res = await request(`/?${new URLSearchParams({ pathname: blobPathname(date) })}`, {
        method: "PUT",
        body: bytes,
        headers: {
            "x-vercel-blob-access": "public",
            "x-content-type": "audio/mpeg",
            "x-add-random-suffix": "0",
            "x-allow-overwrite": force ? "1" : "0",
            "x-content-length": String(bytes.length),
        },
    });
    if (!res.ok) throw new Error(`Blob'a yüklenemedi (${blobPathname(date)}): ${await errorText(res)}`);
    const result = await res.json();
    if (result.url !== blobUrl(date)) {
        throw new Error(`Blob beklenmeyen bir adres döndürdü: ${result.url} (beklenen ${blobUrl(date)}); audioStorage.baseUrl doğru mu?`);
    }
    const check = await findAudio(date);
    if (!check || check.size !== bytes.length) throw new Error(`Yüklenen dosyanın boyutu tutmuyor (${check?.size} ≠ ${bytes.length})`);
    return { url: result.url, skipped: false };
}
