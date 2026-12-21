"use client";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { scanevent, scaneventFormUrl, type ScanEventFormKind } from "@/lib/scanevent";
import { cn } from "@/lib/cn";

/**
 * A registration form from the ScanEvent Manager, embedded in the page (visitor, exhibitor or partner), in the page language.
 * The form reports its own height (postMessage { type: "sf-height", height }), so the frame always fits it:
 * no inner scroll bar and the send button is never cut off. Until the first message arrives, a minimum height is kept.
 */
export function ScanEventForm({ kind, title, minHeight = 1100, className }: { kind: ScanEventFormKind; title: string; minHeight?: number; className?: string }) {
  const locale = useLocale();
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== scanevent.formsOrigin || e.source !== frame.current?.contentWindow) return;
      const d = e.data as { type?: string; height?: number } | null;
      if (d && d.type === "sf-height" && typeof d.height === "number" && d.height > 0) setHeight(Math.ceil(d.height));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <iframe
      ref={frame}
      src={scaneventFormUrl(kind, locale)}
      title={title}
      loading="lazy"
      className={cn("block w-full border-0 bg-white", className)}
      style={{ height: height ?? minHeight }}
    />
  );
}
