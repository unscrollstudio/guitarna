"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import QRCode from "qrcode";
import { days } from "@/content/event";
import { AddToCalendar } from "@/components/ui/AddToCalendar";
import { CheckIcon, DownloadIcon } from "@/components/ui/icons";

const qrPayload = (id: string) => `GUITARNA-EXPO-2027:${id}`;

/** Animated visitor pass with perforated stub; QR generated client-side from the registration ID. */
export function VisitorPass({ id, name, dayIds, onReset }: { id: string; name: string; dayIds: string[]; onReset: () => void }) {
  const t = useTranslations();
  const locale = useLocale();
  const reduce = useReducedMotion();
  const [qr, setQr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Bring the freshly issued pass into view (the form above it is gone, the page got shorter).
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const lenis = (window as unknown as { __lenis?: { scrollTo(t: HTMLElement, o?: { offset?: number; immediate?: boolean }): void } }).__lenis;
    const offset = -((document.querySelector("header")?.offsetHeight ?? 72) + 24);
    if (lenis) lenis.scrollTo(el, { offset, immediate: !!reduce });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: reduce ? "auto" : "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const chosen = days.filter((d) => dayIds.includes(d.id));
  const dayLabel = chosen.map((d) => `${t(`days.${d.id}.short`)} ${d.numeral}`).join(" · ");
  const shortId = id.slice(0, 8).toUpperCase();

  useEffect(() => {
    QRCode.toDataURL(qrPayload(id), { margin: 1, width: 480, color: { dark: "#0A120E", light: "#FFFFFF" }, errorCorrectionLevel: "M" })
      .then(setQr)
      .catch(() => setQr(null));
  }, [id]);

  const download = async () => {
    setBusy(true);
    try {
      await drawAndDownload({
        id,
        shortId,
        name,
        dayLabel,
        rtl: locale === "ar",
        labels: {
          title: t("pass.title"),
          admit: t("pass.admit"),
          dates: t("common.dateRangeLong"),
          venue: t("common.venueFull"),
          show: t("pass.showAtEntrance"),
          idLabel: t("pass.id"),
        },
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div ref={rootRef} className="flex flex-col gap-8">
      <p role="status" className="flex items-center gap-3 text-lg font-bold">
        <span className="grid size-9 place-items-center rounded-full bg-emerald-300 text-forest-900"><CheckIcon size={20} /></span>
        {t("pass.success")}
      </p>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 40, rotateX: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1200 }}
        className="relative mx-auto flex w-full max-w-3xl flex-col overflow-hidden rounded-[1.75rem] bg-forest-800 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9),0_0_0_1px_rgb(76_195_138/0.25)] md:flex-row"
      >
        {/* charter bands */}
        <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-emerald-500" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-crimson-500" />

        {/* main */}
        <div className="relative flex-1 p-7 pt-9 md:p-9">
          <div aria-hidden className="zellige absolute inset-0 opacity-[0.08]" />
          <div className="relative">
            <p className="kicker">{t("pass.title")} · GuitarNA Expo 2027</p>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.14em] text-crimson-300 rtl:tracking-normal">{t("pass.admit")}</p>
            <p className="mt-7 text-xs text-mist">{t("pass.name")}</p>
            <p className="text-[clamp(1.75rem,4vw,2.5rem)] font-black leading-tight tracking-[-0.02em]">{name}</p>
            <div className="mt-6 grid grid-cols-2 gap-5 text-sm">
              <div>
                <p className="text-xs text-mist">{t("pass.days")}</p>
                <p className="font-bold">{dayLabel}</p>
              </div>
              <div>
                <p className="text-xs text-mist">{t("pass.dates")}</p>
                <p className="font-bold">{t("common.dateRangeLong")}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-mist">{t("pass.venue")}</p>
                <p className="font-bold">{t("common.venueFull")}</p>
              </div>
            </div>
          </div>
        </div>

        {/* perforation */}
        <div aria-hidden className="relative h-6 md:h-auto md:w-6">
          <span className="absolute -start-3 top-1/2 size-6 -translate-y-1/2 rounded-full bg-forest-900 md:start-1/2 md:top-0 md:-translate-x-1/2 md:rtl:translate-x-1/2" />
          <span className="absolute -end-3 top-1/2 size-6 -translate-y-1/2 rounded-full bg-forest-900 md:start-1/2 md:top-auto md:bottom-0 md:translate-y-1/2 md:-translate-x-1/2 md:rtl:translate-x-1/2" />
          <span className="absolute inset-x-5 top-1/2 border-t-2 border-dashed border-white/20 md:inset-x-auto md:inset-y-5 md:start-1/2 md:top-auto md:border-s-2 md:border-t-0" />
        </div>

        {/* stub */}
        <div className="flex flex-col items-center justify-center gap-3 p-7 md:w-64 md:p-8">
          <div className="rounded-2xl bg-white p-2.5">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt={t("pass.qrAlt", { id: shortId })} width={180} height={180} className="size-44" />
            ) : (
              <div className="size-44 animate-pulse rounded-lg bg-paper" />
            )}
          </div>
          <p className="text-xs text-mist">{t("pass.id")}</p>
          <p className="tabular -mt-2 font-mono text-lg font-bold tracking-[0.12em]" dir="ltr">{shortId}</p>
        </div>
      </motion.div>

      <p className="text-center text-mist">{t("pass.showAtEntrance")}</p>
      <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-8">
        <button type="button" onClick={download} disabled={busy} className="btn btn-primary">
          <DownloadIcon size={18} /> {busy ? t("pass.downloading") : t("pass.download")}
        </button>
        <AddToCalendar />
        <button type="button" onClick={onReset} className="text-sm font-semibold text-mist underline underline-offset-4 hover:text-white">
          {t("pass.another")}
        </button>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- PNG export (canvas) */
function loadImg(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function drawAndDownload(p: {
  id: string;
  shortId: string;
  name: string;
  dayLabel: string;
  rtl: boolean;
  labels: { title: string; admit: string; dates: string; venue: string; show: string; idLabel: string };
}) {
  const W = 1080;
  const H = 1620;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const family = getComputedStyle(document.body).fontFamily;
  await document.fonts.ready;
  ctx.direction = p.rtl ? "rtl" : "ltr";
  ctx.textAlign = "center";

  // backdrop
  ctx.fillStyle = "#060B08";
  ctx.fillRect(0, 0, W, H);
  // ticket
  roundRect(ctx, 60, 60, W - 120, H - 120, 48);
  ctx.fillStyle = "#101C16";
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "#008744";
  ctx.fillRect(60, 60, W - 120, 12);
  ctx.fillStyle = "#C8102E";
  ctx.fillRect(60, H - 70, W - 120, 10);
  // soft emerald glow
  const g = ctx.createRadialGradient(W / 2, 260, 10, W / 2, 260, 520);
  g.addColorStop(0, "rgba(0,135,68,0.28)");
  g.addColorStop(1, "rgba(0,135,68,0)");
  ctx.fillStyle = g;
  ctx.fillRect(60, 60, W - 120, 700);
  ctx.restore();

  try {
    const icon = await loadImg("/brand/icon-on-dark.webp");
    ctx.drawImage(icon, W / 2 - 80, 120, 160, 160);
  } catch {
    /* icon optional */
  }

  ctx.fillStyle = "#4CC38A";
  ctx.font = `700 30px ${family}`;
  ctx.fillText(`${p.labels.title.toUpperCase()} · GUITARNA EXPO 2027`, W / 2, 340);
  ctx.fillStyle = "#FF8A9B";
  ctx.font = `700 26px ${family}`;
  ctx.fillText(p.labels.admit, W / 2, 385);

  ctx.fillStyle = "#FFFFFF";
  let size = 84;
  ctx.font = `900 ${size}px ${family}`;
  while (ctx.measureText(p.name).width > W - 220 && size > 40) {
    size -= 4;
    ctx.font = `900 ${size}px ${family}`;
  }
  ctx.fillText(p.name, W / 2, 500);

  ctx.font = `700 40px ${family}`;
  ctx.fillText(p.dayLabel, W / 2, 580);
  ctx.fillStyle = "#B9C7BF";
  ctx.font = `500 32px ${family}`;
  ctx.fillText(p.labels.dates, W / 2, 640);
  ctx.fillText(p.labels.venue, W / 2, 686, W - 200);

  // perforation with notches
  const py = 790;
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(60, py, 34, 0, Math.PI * 2);
  ctx.arc(W - 60, py, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#060B08";
  ctx.beginPath();
  ctx.arc(60, py, 34, 0, Math.PI * 2);
  ctx.arc(W - 60, py, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.25)";
  ctx.setLineDash([16, 14]);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(120, py);
  ctx.lineTo(W - 120, py);
  ctx.stroke();
  ctx.setLineDash([]);

  // QR
  const qrUrl = await QRCode.toDataURL(qrPayload(p.id), { margin: 1, width: 520, color: { dark: "#0A120E", light: "#FFFFFF" } });
  const qr = await loadImg(qrUrl);
  roundRect(ctx, W / 2 - 280, 870, 560, 560, 32);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();
  ctx.drawImage(qr, W / 2 - 260, 890, 520, 520);

  ctx.fillStyle = "#B9C7BF";
  ctx.font = `500 28px ${family}`;
  ctx.fillText(p.labels.idLabel, W / 2, 1480);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 44px ui-monospace, monospace`;
  ctx.direction = "ltr";
  ctx.fillText(p.shortId, W / 2, 1530);

  const url = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url;
  a.download = `guitarna-expo-2027-pass-${p.shortId}.png`;
  a.click();
}
