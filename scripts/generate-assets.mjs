import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const root = process.cwd();
const publicDir = root + "/public";
const faviconSvg = await readFile(publicDir + "/favicon.svg");

await sharp(faviconSvg).resize(16, 16).png().toFile(publicDir + "/favicon-16x16.png");
await sharp(faviconSvg).resize(32, 32).png().toFile(publicDir + "/favicon-32x32.png");
await sharp(faviconSvg).resize(180, 180).png().toFile(publicDir + "/apple-touch-icon.png");

const brandPath = publicDir + "/brand/tse-brand-mark-burgundy.svg";
let brandSvg = await readFile(brandPath, "utf8");

brandSvg = brandSvg.replace(
  /<svg\b([^>]*)>/i,
  (_match, attributes) => '<svg' + attributes + ' width="1320" height="520">',
);
brandSvg = brandSvg.replace(/fill=["']#[0-9a-f]{6}["']/gi, 'fill="#FAF5EE"');

const brandMarkPng = await sharp(Buffer.from(brandSvg))
  .resize(255, 101, {
    fit: "contain",
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .png()
  .toBuffer();

const templatePath = new URL("./tse-og-template.svg", import.meta.url);
const template = await readFile(templatePath, "utf8");
const placeholder = "{{BRAND_MARK_SLOT}}";

if (!template.includes(placeholder)) {
  throw new Error("Open Graph template is missing its brand-mark slot.");
}

for (const requiredCopy of ["Make your next move", "matter.", "START A CONVERSATION"]) {
  if (!template.includes(requiredCopy)) {
    throw new Error("Open Graph artwork is missing required conversion copy: " + requiredCopy);
  }
}

const backgroundSvg = template.replace(placeholder, "");
const backgroundPng = await sharp(Buffer.from(backgroundSvg)).png().toBuffer();

const jpeg = await sharp(backgroundPng)
  .composite([{ input: brandMarkPng, left: 296, top: 91 }])
  .jpeg({ quality: 86, mozjpeg: true, progressive: true })
  .toBuffer();

const metadata = await sharp(jpeg).metadata();
if (metadata.format !== "jpeg" || metadata.width !== 1200 || metadata.height !== 630) {
  throw new Error("Open Graph image must be a 1200×630 JPEG.");
}

if (jpeg.byteLength >= 300_000) {
  throw new Error("Open Graph image exceeds 300 KB (" + jpeg.byteLength + " bytes).");
}

const ogDirectory = publicDir + "/og";
const brandDirectory = publicDir + "/brand";
await Promise.all([
  mkdir(ogDirectory, { recursive: true }),
  mkdir(brandDirectory, { recursive: true }),
]);
await Promise.all([
  writeFile(ogDirectory + "/tse-agency.jpg", jpeg),
  writeFile(brandDirectory + "/tse-agency-og.jpg", jpeg),
]);

console.log("Generated favicons and centred 1200×630 TSE Open Graph image (" + Math.round(jpeg.byteLength / 1024) + " KB).");
