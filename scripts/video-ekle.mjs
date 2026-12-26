#!/usr/bin/env node
/**
 * YouTube'a yüklenmiş videoyu makalesine işler; yazının başında oynatıcı görünür.
 * Kullanım: npm run video:ekle -- 2026-12-27 <11 karakterlik YouTube kimliği>
 */
import fs from "node:fs";
import path from "node:path";
import { PUBLIC_DIR, fail, readArticle, readVideo } from "./video-ortak.mjs";

const [date, youtubeId] = process.argv.slice(2);
if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "") || !/^[\w-]{11}$/.test(youtubeId ?? "")) fail("kullanım: npm run video:ekle -- YYYY-AA-GG <youtube-id>");
const video = readVideo(date);
const article = readArticle(video) ?? fail("makale bulunamadı");
const info = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, `${video.articleId}.json`), "utf8"));
const { content, ...rest } = article.post;
const post = { ...rest, video: { youtubeId, title: video.title.split(" | ")[0], poster: `/video/${video.articleId}.jpg`, durationSec: info.durationSec, uploadedISO: date }, content };
fs.writeFileSync(article.file, `${JSON.stringify(post, null, 2)}\n`);
console.log(`✓ video makaleye eklendi: ${video.articleId}`);
