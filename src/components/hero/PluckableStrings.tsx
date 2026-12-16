"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * Six full-width strings that vibrate (damped sine). Silent: no audio.
 * - Mouse: the strings bend toward the cursor and are plucked when it crosses them (hover).
 * - Touch (phones, tablets): a tap plucks the nearest string. Swipes never pluck, so scrolling stays clean.
 * - Any click near a string also plucks it.
 * - SSR renders static strings (CSS), so first paint / LCP never waits for the canvas.
 * - The canvas mounts on idle, reads the static strings' positions and takes over.
 * - prefers-reduced-motion: the static strings stay, no canvas, no listeners.
 * Light theme: ink strings at 18–28% (thicker = darker), the G string emerald-500, a soft emerald glow when plucked.
 * Decorative: aria-hidden.
 */

const THICK = [2.1, 1.75, 1.45, 1.15, 0.95, 0.8];
const EMERALD = 3; // the G string glows emerald
/** Rest opacity per string: thickest (low E) darkest. */
const INK_ALPHA = [0.28, 0.26, 0.24, 0.22, 0.2, 0.18];
const VISUAL_HZ = [6.5, 7.6, 8.8, 10.2, 11.6, 13.2];
const TAU = 0.75; // s, decay time

type Mode = "idle" | "held" | "vib";
interface StringState {
  y: number; // rest position (canvas px)
  mode: Mode;
  px: number; // bend/pluck position
  hold: number; // held displacement
  amp: number;
  t0: number;
}

export function PluckableStrings({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const staticRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const staticLines = staticRef.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf = 0;
    let running = false;
    let visible = true;
    let last: { x: number; y: number } | null = null;
    const strings: StringState[] = Array.from({ length: 6 }, () => ({ y: 0, mode: "idle", px: 0, hold: 0, amp: 0, t0: 0 }));
    let maxBend = 26;

    const measure = () => {
      const r = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width;
      H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      const lines = staticLines.children;
      for (let i = 0; i < 6; i++) {
        const lr = (lines[i] as HTMLElement).getBoundingClientRect();
        strings[i]!.y = lr.top - r.top + lr.height / 2;
      }
      const gap = strings[1]!.y - strings[0]!.y;
      maxBend = Math.max(14, Math.min(34, gap * 1.4));
      draw(performance.now());
    };

    // Triangle shape peaking at px, 0 at both ends
    const tri = (x: number, px: number) => {
      const p = Math.min(Math.max(px, W * 0.04), W * 0.96);
      return x <= p ? x / p : (W - x) / (W - p);
    };

    const disp = (s: StringState, i: number, x: number, now: number) => {
      if (s.mode === "held") return s.hold * tri(x, s.px);
      if (s.mode === "vib") {
        const t = (now - s.t0) / 1000;
        const env = Math.exp(-t / TAU);
        return s.amp * env * tri(x, s.px) * Math.cos(2 * Math.PI * VISUAL_HZ[i]! * t);
      }
      return 0;
    };

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const steps = Math.max(24, Math.min(90, Math.round(W / 18)));
      for (let i = 0; i < 6; i++) {
        const s = strings[i]!;
        let energy = 0;
        if (s.mode === "held") energy = Math.abs(s.hold) / maxBend;
        if (s.mode === "vib") energy = (Math.abs(s.amp) * Math.exp(-(now - s.t0) / 1000 / TAU)) / maxBend;
        energy = Math.min(1, energy);
        const isEm = i === EMERALD;
        const alpha = isEm ? 0.6 + energy * 0.4 : INK_ALPHA[i]! + energy * 0.3;
        ctx.strokeStyle = isEm ? `rgba(0,135,68,${alpha})` : `rgba(10,18,14,${alpha})`;
        ctx.lineWidth = THICK[i]! + energy * 0.6;
        ctx.shadowBlur = energy > 0.05 ? 12 * energy : 0;
        ctx.shadowColor = isEm ? "rgba(0,135,68,0.55)" : "rgba(0,135,68,0.35)";
        ctx.beginPath();
        for (let k = 0; k <= steps; k++) {
          const x = (k / steps) * W;
          const y = s.y + (s.mode === "idle" ? 0 : disp(s, i, x, now));
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const tick = (now: number) => {
      let active = false;
      for (const s of strings) {
        if (s.mode === "vib") {
          const t = (now - s.t0) / 1000;
          if (Math.abs(s.amp) * Math.exp(-t / TAU) < 0.25) s.mode = "idle";
          else active = true;
        } else if (s.mode === "held") active = true;
      }
      draw(now);
      if (active && visible) raf = requestAnimationFrame(tick);
      else running = false;
    };
    const kick = () => {
      if (!running && visible) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    const release = (i: number, amp: number, px: number) => {
      const s = strings[i]!;
      s.mode = "vib";
      s.amp = Math.max(-maxBend, Math.min(maxBend, amp));
      s.px = px;
      s.t0 = performance.now();
    };

    const move = (x: number, y: number) => {
      if (x < 0 || x > W || y < -40 || y > H + 40) {
        leave();
        last = null;
        return;
      }
      for (let i = 0; i < 6; i++) {
        const s = strings[i]!;
        const d = y - s.y;
        if (s.mode === "held") {
          if (Math.abs(d) > maxBend) release(i, Math.sign(d) * maxBend, s.px);
          else {
            s.hold = d;
            s.px = x;
          }
          continue;
        }
        if (!last) continue;
        const pd = last.y - s.y;
        const crossed = (pd < 0 && d >= 0) || (pd > 0 && d <= 0);
        if (!crossed) continue;
        const speed = Math.hypot(x - last.x, y - last.y);
        if (speed > 22) {
          // fast sweep: immediate pluck in the direction of travel
          release(i, Math.sign(y - last.y || 1) * Math.min(maxBend, 5 + speed * 0.3), x);
        } else {
          s.mode = "held";
          s.px = x;
          s.hold = d;
        }
      }
      last = { x, y };
      kick();
    };

    const leave = () => {
      strings.forEach((s, i) => {
        if (s.mode === "held") release(i, s.hold, s.px);
      });
      kick();
    };

    const local = (cx: number, cy: number) => {
      const r = canvas.getBoundingClientRect();
      return { x: cx - r.left, y: cy - r.top };
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return; // hover is for mice only; touch uses taps (onTap)
      const p = local(e.clientX, e.clientY);
      move(p.x, p.y);
    };

    // Tap / click: pluck the string nearest to the point, if it's close enough.
    let flip = 1;
    const onTap = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target?.closest("a, button, input, select, textarea, label, summary, [role='button']")) return;
      const p = local(e.clientX, e.clientY);
      if (p.x < 0 || p.x > W) return;
      let best = -1;
      let bestD = Infinity;
      strings.forEach((s, i) => {
        const d = Math.abs(p.y - s.y);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      const gap = Math.abs(strings[1]!.y - strings[0]!.y);
      const reach = Math.max(28, gap * 1.6);
      if (best < 0 || bestD > reach) return;
      flip = -flip;
      release(best, flip * maxBend * 0.8, p.x);
      // the neighbours ring softly in sympathy
      for (const n of [best - 1, best + 1]) {
        const s = strings[n];
        if (s && s.mode === "idle") {
          s.mode = "vib";
          s.amp = -flip * maxBend * 0.22;
          s.px = p.x;
          s.t0 = performance.now();
        }
      }
      kick();
    };

    // Start on idle so the strings never compete with first paint.
    const ric =
      (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback ??
      ((cb: () => void) => window.setTimeout(cb, 200));
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let introTimer = 0;
    let started = false;

    const start = () => {
      started = true;
      measure();
      canvas.style.opacity = "1";
      staticLines.style.opacity = "0";
      ro = new ResizeObserver(() => measure());
      ro.observe(wrap);
      io = new IntersectionObserver(([en]) => {
        visible = !!en?.isIntersecting;
        if (visible) kick();
      });
      io.observe(wrap);
      const host = wrap.parentElement ?? wrap;
      host.addEventListener("pointermove", onPointer, { passive: true });
      host.addEventListener("pointerleave", leave, { passive: true });
      host.addEventListener("click", onTap);
      // A gentle silent strum once, to hint that the strings are alive.
      introTimer = window.setTimeout(() => {
        strings.forEach((_, i) =>
          window.setTimeout(() => {
            const s = strings[i]!;
            if (s.mode !== "idle") return;
            s.mode = "vib";
            s.amp = 5 - i * 0.4;
            s.px = W * 0.62;
            s.t0 = performance.now();
            kick();
          }, i * 70),
        );
      }, 900);
    };
    const handle = ric(start, { timeout: 1500 });

    return () => {
      if (!started) {
        const cancel = (window as unknown as { cancelIdleCallback?: (h: number) => void }).cancelIdleCallback;
        if (cancel) cancel(handle as number);
        else window.clearTimeout(handle as number);
      }
      window.clearTimeout(introTimer);
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      const host = wrap.parentElement ?? wrap;
      host.removeEventListener("pointermove", onPointer);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("click", onTap);
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      {/* Static strings (SSR + reduced motion). Positions drive the canvas. */}
      <div
        ref={staticRef}
        data-testid="hero-strings"
        className="absolute inset-x-0 flex flex-col transition-opacity duration-300"
        style={{ top: "var(--strings-top, 62%)", gap: "var(--strings-gap, clamp(14px, 2.4vh, 24px))", transform: "translateY(-50%)" }}
      >
        {THICK.map((t, i) => (
          <span
            key={i}
            className="block w-full"
            style={{
              height: t,
              background: i === EMERALD ? "rgba(0,135,68,0.6)" : `rgba(10,18,14,${INK_ALPHA[i]})`,
            }}
          />
        ))}
      </div>
      <canvas ref={canvasRef} className="absolute inset-0 opacity-0 transition-opacity duration-300" />
    </div>
  );
}
