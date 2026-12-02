#!/usr/bin/env node
/**
 * Builds the preset wallpapers and uploads them to Cloudflare R2.
 *
 *   npm run wallpapers            process new or changed originals, upload, write the manifest
 *   npm run wallpapers -- --dry   process and write the manifest, but don't upload
 *
 * Originals live in wallpapers/<category>/<name>-light.<ext> + <name>-dark.<ext> (a pair), or a single
 * <name>.<ext> used in both modes. For each image it writes, under .wallpapers-cache/<name>/:
 *   - up to 4 widths (1280/1920/2560/3840, never enlarged) as AVIF and WebP
 *   - a 480 px WebP thumbnail for the Settings grid
 * and records an average colour, a tiny blurred preview (data URL) and whether the top of the image is
 * light or dark (so the menu bar text stays readable). File names carry a content hash, so they never
 * change in place and can be cached for a year.
 *
 * Upload uses rclone with the R2_* values from .env.local. Already uploaded files are skipped.
 * The manifest (src/os/wallpapers/wallpapers.json) is committed and bundled into the site.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_DIR = path.join(ROOT, "wallpapers");
const OUT_DIR = path.join(ROOT, ".wallpapers-cache");
const MANIFEST = path.join(ROOT, "src/os/wallpapers/wallpapers.json");

/** Category folders, in the order Settings shows them. */
const CATEGORIES = ["landscapes", "minimalist"];
const WIDTHS = [1280, 1920, 2560, 3840];
const THUMB_WIDTH = 480;
const EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".tif",
  ".tiff",
]);
/** Bump to force every image to be processed again (e.g. after changing the settings below). */
const PIPELINE_VERSION = 1;
const CACHE_CONTROL = "public, max-age=31536000, immutable";

const dry = process.argv.includes("--dry");
const hash = (buffer, length = 10) =>
  createHash("sha256").update(buffer).digest("hex").slice(0, length);
const titleCase = (id) =>
  id.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

async function readManifest() {
  try {
    return JSON.parse(await readFile(MANIFEST, "utf8"));
  } catch {
    return { wallpapers: [] };
  }
}

/** Finds every original and groups light/dark files into one wallpaper. */
async function findOriginals() {
  const found = new Map();
  for (const category of CATEGORIES) {
    const dir = path.join(SOURCE_DIR, category);
    if (!existsSync(dir)) continue;
    for (const file of (await readdir(dir)).sort()) {
      const ext = path.extname(file).toLowerCase();
      if (!EXTENSIONS.has(ext)) continue;
      const base = path.basename(file, path.extname(file));
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(base)) {
        throw new Error(
          `${category}/${file}: use lowercase kebab-case names, e.g. rolling-hills-light${ext}`,
        );
      }
      const match = base.match(/^(.*)-(light|dark)$/);
      const id = match ? match[1] : base;
      const variant = match ? match[2] : "light";
      const existing = found.get(id);
      if (existing && existing.category !== category)
        throw new Error(
          `"${id}" exists in both ${existing.category} and ${category}`,
        );
      const entry = existing ?? { id, category, files: {} };
      if (entry.files[variant])
        throw new Error(`"${id}" has two ${variant} images`);
      entry.files[variant] = path.join(dir, file);
      found.set(id, entry);
    }
  }
  for (const entry of found.values()) {
    if (entry.files.dark && !entry.files.light)
      throw new Error(`"${entry.id}" has a dark image but no light one`);
  }
  return [...found.values()];
}

async function writeOutput(relative, buffer) {
  const file = path.join(OUT_DIR, relative);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, buffer);
}

/** Processes one original into its sizes, thumbnail and previews. */
async function processImage(id, variant, file, sourceHash) {
  const input = sharp(file, { limitInputPixels: 268_402_689 }).rotate(); // EXIF orientation
  const { width, height } = await input
    .clone()
    .toBuffer({ resolveWithObject: true })
    .then(({ info }) => info);
  const widths = [
    ...WIDTHS.filter((w) => w < width),
    Math.min(width, WIDTHS.at(-1)),
  ];

  const avif = {};
  const webp = {};
  for (const w of widths) {
    const resized = input
      .clone()
      .resize({ width: w, kernel: "lanczos3", withoutEnlargement: true });
    const avifBuffer = await resized
      .clone()
      .avif({ quality: 62, effort: 5 })
      .toBuffer();
    const webpBuffer = await resized
      .clone()
      .webp({ quality: 88, effort: 6, smartSubsample: true })
      .toBuffer();
    avif[w] = `${id}/${variant}-${w}.${hash(avifBuffer)}.avif`;
    webp[w] = `${id}/${variant}-${w}.${hash(webpBuffer)}.webp`;
    await writeOutput(avif[w], avifBuffer);
    await writeOutput(webp[w], webpBuffer);
  }

  const thumbBuffer = await input
    .clone()
    .resize({ width: THUMB_WIDTH, kernel: "lanczos3" })
    .webp({ quality: 80, effort: 6 })
    .toBuffer();
  const thumb = `${id}/${variant}-thumb.${hash(thumbBuffer)}.webp`;
  await writeOutput(thumb, thumbBuffer);

  // Average colour: what shows before anything else loads.
  const { data: average } = await input
    .clone()
    .resize(1, 1, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const color = `#${[...average].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;

  // Tiny preview, blurred further by CSS, shown while the full image loads.
  const blurBuffer = await input
    .clone()
    .resize(32, null, { kernel: "cubic" })
    .webp({ quality: 45 })
    .toBuffer();
  const blur = `data:image/webp;base64,${blurBuffer.toString("base64")}`;

  // Is the strip under the menu bar light or dark? Decides the menu bar text colour.
  const { data: strip } = await input
    .clone()
    .resize(64, 64, { fit: "fill" })
    .extract({ left: 0, top: 0, width: 64, height: 4 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let luminance = 0;
  for (let i = 0; i < strip.length; i += 3)
    luminance +=
      0.2126 * strip[i] + 0.7152 * strip[i + 1] + 0.0722 * strip[i + 2];
  luminance /= strip.length / 3;
  const tone = luminance > 150 ? "light" : "dark";

  return {
    width,
    height,
    color,
    blur,
    tone,
    thumb,
    avif,
    webp,
    source: sourceHash,
  };
}

function upload() {
  const env = Object.fromEntries(
    [
      "R2_ACCOUNT_ID",
      "R2_ACCESS_KEY_ID",
      "R2_SECRET_ACCESS_KEY",
      "R2_BUCKET",
    ].map((key) => [key, process.env[key]]),
  );
  const missing = Object.entries(env)
    .filter(([, value]) => !value)
    .map(([key]) => key);
  if (missing.length)
    throw new Error(`Missing ${missing.join(", ")} (set them in .env.local)`);

  const rclone = process.env.RCLONE_PATH || "rclone";
  const rcloneEnv = {
    ...process.env,
    RCLONE_CONFIG_R2_TYPE: "s3",
    RCLONE_CONFIG_R2_PROVIDER: "Cloudflare",
    RCLONE_CONFIG_R2_ACCESS_KEY_ID: env.R2_ACCESS_KEY_ID,
    RCLONE_CONFIG_R2_SECRET_ACCESS_KEY: env.R2_SECRET_ACCESS_KEY,
    RCLONE_CONFIG_R2_ENDPOINT: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    RCLONE_CONFIG_R2_NO_CHECK_BUCKET: "true",
  };
  // One pass per type, so Content-Type is always right. Hashed names never change, so existing files are skipped.
  for (const [ext, type] of [
    ["avif", "image/avif"],
    ["webp", "image/webp"],
  ]) {
    const result = spawnSync(
      rclone,
      [
        "copy",
        OUT_DIR,
        `r2:${env.R2_BUCKET}`,
        "--include",
        `*.${ext}`,
        "--ignore-existing",
        "--header-upload",
        `Cache-Control: ${CACHE_CONTROL}`,
        "--header-upload",
        `Content-Type: ${type}`,
        "--transfers",
        "8",
        "--stats-one-line",
        "-q",
      ],
      { env: rcloneEnv, stdio: "inherit" },
    );
    if (result.error)
      throw new Error(
        `Couldn't run rclone (${result.error.message}). Install it or set RCLONE_PATH.`,
      );
    if (result.status !== 0)
      throw new Error(`rclone exited with ${result.status}`);
  }
}

async function main() {
  const baseUrl = (
    process.env.R2_PUBLIC_URL || "https://img.harashish.in"
  ).replace(/\/$/, "");
  const previous = await readManifest();
  const previousById = new Map(
    previous.wallpapers.map((wallpaper) => [wallpaper.id, wallpaper]),
  );
  const originals = await findOriginals();
  const wallpapers = [];

  for (const { id, category, files } of originals) {
    const entry = { id, name: titleCase(id), category };
    for (const variant of ["light", "dark"]) {
      if (!files[variant]) continue;
      const sourceHash = `${PIPELINE_VERSION}:${hash(await readFile(files[variant]), 16)}`;
      const cached = previousById.get(id)?.[variant];
      if (cached?.source === sourceHash) {
        entry[variant] = cached;
        console.log(`  ${id} ${variant}: unchanged`);
      } else {
        console.log(
          `  ${id} ${variant}: processing ${path.relative(ROOT, files[variant])}`,
        );
        entry[variant] = await processImage(
          id,
          variant,
          files[variant],
          sourceHash,
        );
      }
    }
    wallpapers.push(entry);
  }

  wallpapers.sort(
    (a, b) =>
      CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) ||
      a.name.localeCompare(b.name),
  );

  if (!dry) {
    console.log("Uploading to R2…");
    upload();
  }

  await mkdir(path.dirname(MANIFEST), { recursive: true });
  await writeFile(
    MANIFEST,
    `${JSON.stringify({ baseUrl, categories: CATEGORIES, wallpapers }, null, 2)}\n`,
  );
  console.log(
    `Wrote ${path.relative(ROOT, MANIFEST)} (${wallpapers.length} wallpapers)${dry ? ", not uploaded (--dry)" : ""}`,
  );
}

main().catch((error) => {
  console.error(`\n${error.message}`);
  process.exit(1);
});
