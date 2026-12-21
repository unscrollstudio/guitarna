/**
 * Refreshes the embedded copy of the ScanEvent Manager forms (src/content/scanevent-forms/*.json),
 * shown when the Manager can't be reached. Read-only: it only downloads the live form pages.
 *   npm run forms:snapshot
 */
import { writeFileSync } from "node:fs";
import { scaneventFormUrl } from "../src/lib/scanevent";
import { parseScanEventForm } from "../src/lib/scanevent-form-parse";

const UA = "GuitarNA-Expo-Site/1.0 (+https://www.guitarnaexpo.com)";

(async () => {
  for (const kind of ["visitor", "exhibitor", "partner"] as const) {
    for (const lang of ["fr", "en", "ar"] as const) {
      const res = await fetch(scaneventFormUrl(kind, lang), { headers: { "User-Agent": UA } });
      if (!res.ok) throw new Error(`${kind}/${lang}: HTTP ${res.status}`);
      const schema = parseScanEventForm(await res.text(), lang);
      writeFileSync(`src/content/scanevent-forms/${kind}_${lang}.json`, JSON.stringify(schema, null, 2) + "\n");
      const n = schema.items.filter((x) => x.kind === "field").length;
      console.log(`${kind}/${lang}: ${n} fields, ${schema.items.length - n} sections`);
    }
  }
})().catch((e) => { console.error(e); process.exit(1); });
