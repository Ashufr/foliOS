#!/usr/bin/env node
/**
 * Uploads the resume to Cloudflare R2 and points the site at it.
 *
 *   npm run resume            upload resume/resume.pdf and write src/data/resume.json
 *   npm run resume -- --dry   write the manifest, but don't upload
 *
 * The file is stored as resume/resume-<hash>.pdf, so its name changes whenever the PDF does and it can be
 * cached for a year. Upload uses rclone with the R2_* values from .env.local, as the wallpaper script does.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "resume/resume.pdf");
const MANIFEST = path.join(ROOT, "src/data/resume.json");
const DOWNLOAD_NAME = "Harashish_Chaine_Resume.pdf";
const CACHE_CONTROL = "public, max-age=31536000, immutable";
const dry = process.argv.includes("--dry");

const pdf = await readFile(SOURCE);
if (pdf.subarray(0, 5).toString() !== "%PDF-") throw new Error(`${SOURCE} isn't a PDF`);
const key = `resume/resume-${createHash("sha256").update(pdf).digest("hex").slice(0, 12)}.pdf`;
const baseUrl = (process.env.R2_PUBLIC_URL || "https://img.harashish.in").replace(/\/$/, "");

if (!dry) upload();

const manifest = { url: `${baseUrl}/${key}`, downloadName: DOWNLOAD_NAME };
await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`${dry ? "Would upload" : "Uploaded"} ${manifest.url}`);

function upload() {
  const env = Object.fromEntries(
    ["R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET"].map((name) => [
      name,
      process.env[name],
    ]),
  );
  const missing = Object.keys(env).filter((name) => !env[name]);
  if (missing.length) throw new Error(`Missing ${missing.join(", ")} (set them in .env.local)`);

  const result = spawnSync(
    process.env.RCLONE_PATH || "rclone",
    [
      "copyto",
      SOURCE,
      `r2:${env.R2_BUCKET}/${key}`,
      "--ignore-existing",
      "--header-upload",
      `Cache-Control: ${CACHE_CONTROL}`,
      "--header-upload",
      "Content-Type: application/pdf",
      "--header-upload",
      `Content-Disposition: inline; filename="${DOWNLOAD_NAME}"`,
      "-q",
    ],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        RCLONE_CONFIG_R2_TYPE: "s3",
        RCLONE_CONFIG_R2_PROVIDER: "Cloudflare",
        RCLONE_CONFIG_R2_ACCESS_KEY_ID: env.R2_ACCESS_KEY_ID,
        RCLONE_CONFIG_R2_SECRET_ACCESS_KEY: env.R2_SECRET_ACCESS_KEY,
        RCLONE_CONFIG_R2_ENDPOINT: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        RCLONE_CONFIG_R2_NO_CHECK_BUCKET: "true",
      },
    },
  );
  if (result.error) throw new Error(`Couldn't run rclone (${result.error.message}). Install it or set RCLONE_PATH.`);
  if (result.status !== 0) throw new Error(`rclone exited with ${result.status}`);
}
