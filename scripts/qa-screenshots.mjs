// QA: screenshots of routes at several widths/locales + horizontal-overflow check + console errors.
// Usage: node scripts/qa-screenshots.mjs [baseUrl] [--routes=/,/program] [--widths=390,1440] [--locales=en,ar] [--full] [--out=dir]
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith("--")) ?? "http://localhost:3000").replace(/\/$/, "");
const opt = (k, d) => (args.find((a) => a.startsWith(`--${k}=`))?.split("=")[1] ?? d);
const routes = opt("routes", "/,/program,/artists,/exhibitors,/exhibit,/partners,/register,/visit,/about,/contact,/privacy,/legal,/this-does-not-exist").split(",");
const widths = opt("widths", "390,1440").split(",").map(Number);
const locales = opt("locales", "en,ar").split(",");
const full = args.includes("--full");
const out = opt("out", "qa-screenshots");
const reduced = args.includes("--reduced");

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const problems = [];

for (const width of widths) {
  const ctx = await browser.newContext({
    viewport: { width, height: width < 768 ? 844 : 900 },
    deviceScaleFactor: 1,
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  for (const locale of locales) {
    for (const route of routes) {
      const page = await ctx.newPage();
      const errors = [];
      page.on("console", (m) => {
        if (m.type() === "error" || (m.type() === "warning" && /hydrat/i.test(m.text()))) errors.push(m.text());
      });
      page.on("pageerror", (e) => errors.push(String(e)));
      const url = `${base}/${locale}${route === "/" ? "" : route}`;
      await page.goto(url, { waitUntil: "networkidle" });
      // Scroll through so in-view animations settle, then back to top.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(1200);
      const overflow = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const offenders = [];
        for (const el of document.querySelectorAll("body *")) {
          const r = el.getBoundingClientRect();
          if (r.width && (r.right > vw + 1 || r.left < -1)) {
            const st = getComputedStyle(el);
            if (st.position === "fixed") continue;
            let p = el.parentElement, clipped = false;
            while (p) {
              const ps = getComputedStyle(p);
              if (/(hidden|clip|auto|scroll)/.test(ps.overflowX)) { clipped = true; break; }
              p = p.parentElement;
            }
            if (!clipped) offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
          }
        }
        return { scroll: document.documentElement.scrollWidth > vw, offenders: offenders.slice(0, 5) };
      });
      const name = `${out}/${locale}${route === "/" ? "_home" : route.replace(/\//g, "_")}-${width}.png`;
      await page.screenshot({ path: name, fullPage: full });
      if (overflow.scroll || overflow.offenders.length) problems.push(`[overflow] ${url} @${width}: ${overflow.offenders.join(", ")}`);
      for (const e of errors.filter((x) => !(route.includes("does-not-exist") && /status of 404/.test(x)))) problems.push(`[console] ${url} @${width}: ${e.slice(0, 300)}`);
      await page.close();
      process.stdout.write(".");
    }
  }
  await ctx.close();
}
await browser.close();
console.log(`\nDone. ${problems.length} problem(s).`);
for (const p of problems) console.log(p);
