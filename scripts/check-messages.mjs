#!/usr/bin/env node
/** Every locale must expose the same keys (and array lengths) as messages/en.json. */
import { readFile } from "node:fs/promises";

const LOCALES = ["en", "fr", "ar"];
const IGNORE = new Set(["_review"]);

function keys(obj, prefix = "", out = new Map()) {
  if (Array.isArray(obj)) {
    out.set(prefix, `array(${obj.length})`);
    obj.forEach((v, i) => keys(v, `${prefix}[${i}]`, out));
  } else if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) if (!IGNORE.has(k)) keys(v, prefix ? `${prefix}.${k}` : k, out);
  } else out.set(prefix, "leaf"); // an intentionally empty string (e.g. a title part a language doesn't need) is fine
  return out;
}

const maps = Object.fromEntries(
  await Promise.all(LOCALES.map(async (l) => [l, keys(JSON.parse(await readFile(`messages/${l}.json`, "utf8")))])),
);
const base = maps.en;
let problems = 0;
for (const l of LOCALES) {
  const m = maps[l];
  for (const [k, kind] of base) {
    if (!m.has(k)) { console.error(`✗ ${l}: missing ${k}`); problems++; }
    else if (m.get(k) !== kind) { console.error(`✗ ${l}: ${k} is ${m.get(k)}, en is ${kind}`); problems++; }
  }
  for (const k of m.keys()) if (!base.has(k)) { console.error(`✗ ${l}: extra ${k}`); problems++; }
}
if (problems) process.exit(1);
console.log(`✓ messages: ${base.size} keys in parity across ${LOCALES.join(", ")}`);
