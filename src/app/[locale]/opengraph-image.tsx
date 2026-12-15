import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { routing } from "@/i18n/routing";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const alt = "GuitarNA Expo 2027 · 07–09 January 2027 · Palais de la Culture Moufdi Zakaria, Algiers";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Latin-only text on purpose: the built-in OG font has no Arabic glyphs (see README). */
const dateLine: Record<string, string> = {
  en: "07 – 09 JANUARY 2027",
  fr: "07 – 09 JANVIER 2027",
  ar: "07 – 09 JANUARY 2027",
};
const freeLine: Record<string, string> = { en: "Free entry", fr: "Entrée gratuite", ar: "Free entry" };

export default async function OgImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const logo = await readFile(join(process.cwd(), "public/brand/logo-on-dark.png"), "base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0A120E", color: "#fff", position: "relative", fontFamily: "sans-serif" }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 12, background: "#008744", display: "flex" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 8, background: "#C8102E", display: "flex" }} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 470 + i * 18, height: 1 + (5 - i) * 0.4, background: "rgba(255,255,255,0.16)", display: "flex" }} />
        ))}
        <div style={{ display: "flex", alignItems: "center", padding: "0 80px", gap: 64, width: "100%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/png;base64,${logo}`} width={340} height={337} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 6, color: "#4CC38A" }}>2ND EDITION · ALGIERS</div>
            <div style={{ fontSize: 92, fontWeight: 900, lineHeight: 1, marginTop: 18, letterSpacing: -3 }}>GuitarNA Expo</div>
            <div style={{ fontSize: 44, fontWeight: 700, marginTop: 22 }}>{dateLine[locale] ?? dateLine.en}</div>
            <div style={{ fontSize: 28, color: "#B9C7BF", marginTop: 14 }}>Palais de la Culture Moufdi Zakaria · Kouba</div>
            <div style={{ display: "flex", marginTop: 30 }}>
              <div style={{ background: "#C8102E", padding: "10px 22px", borderRadius: 999, fontSize: 26, fontWeight: 700 }}>{freeLine[locale] ?? freeLine.en}</div>
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
