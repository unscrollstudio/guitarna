// Copies and optimises assets from _kit/ into public/ with clean kebab-case names.
// Logos are only resized/re-encoded: never recoloured, cropped, stretched or rotated.
// Run: npm run assets
import sharp from "sharp";
import { mkdir, copyFile } from "node:fs/promises";
import path from "node:path";

const KIT = "_kit";
const OUT = "public";
const k = (...p) => path.join(KIT, ...p);
const o = (...p) => path.join(OUT, ...p);

await mkdir(o("brand"), { recursive: true });
await mkdir(o("exhibitors"), { recursive: true });
await mkdir(o("media"), { recursive: true });
await mkdir("src/app", { recursive: true });

// ---- Brand ---------------------------------------------------------------
const LOGOS = k("01_Logos_Officiels");
await copyFile(path.join(LOGOS, "Logo_GuitarNA_Expo_Vectoriel_Fond_Sombre.svg"), o("brand", "logo-on-dark.svg"));
await copyFile(path.join(LOGOS, "Logo_GuitarNA_Expo_Vectoriel_Fond_Clair.svg"), o("brand", "logo-on-light.svg"));

const webp = (src, dst, width) =>
  sharp(src).resize({ width, withoutEnlargement: true }).webp({ quality: 90, alphaQuality: 100 }).toFile(dst);

await webp(path.join(LOGOS, "Icone_GuitarNA_Expo_Transparent_Fond_Sombre.png"), o("brand", "icon-on-dark.webp"), 256);
await webp(path.join(LOGOS, "Icone_GuitarNA_Expo_Transparent_Fond_Clair.png"), o("brand", "icon-on-light.webp"), 256);
await webp(path.join(LOGOS, "Logo_Palais_Culture_Moufdi_Zakaria_Embleme.png"), o("brand", "palais-de-la-culture.webp"), 205);
// PNG copies used by the OG image renderer (Satori doesn't decode webp)
await sharp(path.join(LOGOS, "Logo_GuitarNA_Expo_Transparent_Fond_Sombre.png")).resize({ width: 420 }).png().toFile(o("brand", "logo-on-dark.png"));

// Favicons: the filled (light-background) icon reads best at small sizes.
const iconSrc = path.join(LOGOS, "Icone_GuitarNA_Expo_Transparent_Fond_Clair.png");
await sharp(iconSrc).resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile("src/app/icon.png");
// Apple touch icon: dark charter background with safe padding
const appleInner = await sharp(path.join(LOGOS, "Icone_GuitarNA_Expo_Transparent_Fond_Sombre.png"))
  .resize(132, 132, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .toBuffer();
await sharp({ create: { width: 180, height: 180, channels: 4, background: "#0A120E" } })
  .composite([{ input: appleInner, gravity: "center" }])
  .png()
  .toFile("src/app/apple-icon.png");

// ---- Exhibitors ----------------------------------------------------------
const EX = k("02_Logos_Exposants_et_Partenaires");
const exhibitors = [
  ["01_Farid_Taleb_Lutherie.png", "taleb-lutherie"],
  ["02_PLUG_dz.jpg", "plug"],
  ["03_LOCAL_Studio.jpg", "local-studio"],
  ["04_YAC_Events.png", "yac-events"],
  ["05_Sidman_Effects.png", "sidman-effects"],
  ["06_RG_Electronics.png", "rg-electronics"],
  ["07_EchoRoots.png", "echoroots"],
  ["08_CaraFen.png", "carafen"],
  ["09_Larbaa_Music_Blanc_Fond_Sombre.png", "larbaa-music"],
  ["09_Larbaa_Music_Fond_Clair.png", "larbaa-music-light"],
];
for (const [file, slug] of exhibitors) {
  const meta = await sharp(path.join(EX, file)).metadata();
  await webp(path.join(EX, file), o("exhibitors", `${slug}.webp`), Math.min(640, meta.width ?? 640));
}

// ---- Hero arch photo -----------------------------------------------------
// Lower part of the clean poster only: guitars, zellige balustrade, bay, Maqam Echahid.
// Window verified visually: y 570 → 1062 holds no poster lettering.
const poster = k("03_Visuels_et_Affiches_Jan2027", "Affiche_Officielle_GuitarNA_Expo_Jan2027_Sans_Bandeau.jpg");
const crop = { left: 0, top: 570, width: 863, height: 492 };
await sharp(poster).extract(crop).jpeg({ quality: 92, mozjpeg: true }).toFile(o("media", "hero-arch.jpg"));
await sharp(poster).extract(crop).webp({ quality: 86 }).toFile(o("media", "hero-arch.webp"));
await sharp(poster).extract(crop).avif({ quality: 62 }).toFile(o("media", "hero-arch.avif"));

console.log("Assets ready.");
