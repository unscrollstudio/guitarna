#!/usr/bin/env node
/**
 * Editorial guard-rails (brief): forbidden wording + no gold / yellow-gold colours in the identity.
 * Scans src/ and messages/. Exit code 1 on any hit.
 */
import { readdir, readFile } from "node:fs/promises";
import { join, extname } from "node:path";

const ROOTS = ["src", "messages"];
const EXT = new Set([".ts", ".tsx", ".css", ".json", ".mjs", ".js", ".svg"]);
const FORBIDDEN = [
  /minist[eè]re/i, /ministry/i, /patronage/i, /وزارة/, /رعاية سامية/,
  /mehdi\s+flamenco/i,
  /d[ée]cembre\s+2026/i, /december\s+2026/i,
  /1[\s  ,.]?500\s*(visit|visiteurs|زائر)/i, /\b1 500\b/, /\b1,500\b/,
];

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (EXT.has(extname(e.name))) yield p;
  }
}

function hexToHsl(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3 || h.length === 4) h = [...h.slice(0, 3)].map((c) => c + c).join("");
  h = h.slice(0, 6);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  hue = (hue * 60 + 360) % 360;
  return { h: hue, s, l };
}
const isGold = ({ h, s, l }) => h >= 40 && h <= 65 && s > 0.35 && l > 0.15 && l < 0.85; // very light creams (e.g. a partner logo's own paper background) are not gold

const hits = [];
for (const root of ROOTS) {
  for await (const file of walk(root)) {
    const lines = (await readFile(file, "utf8")).split(/\r?\n/);
    lines.forEach((line, i) => {
      for (const re of FORBIDDEN) if (re.test(line)) hits.push(`${file}:${i + 1}  forbidden ${re}  →  ${line.trim().slice(0, 120)}`);
      for (const m of line.matchAll(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi)) {
        if (isGold(hexToHsl(m[0]))) hits.push(`${file}:${i + 1}  gold/yellow colour ${m[0]}`);
      }
      if (/\b(gold|golden|amber|yellow)-\d{2,3}\b|\bdoré\b/i.test(line)) hits.push(`${file}:${i + 1}  gold/yellow token  →  ${line.trim().slice(0, 120)}`);
    });
  }
}

if (hits.length) {
  console.error(`✗ copy-check: ${hits.length} issue(s)\n` + hits.join("\n"));
  process.exit(1);
}
console.log("✓ copy-check: no forbidden wording, no gold/yellow colours");
