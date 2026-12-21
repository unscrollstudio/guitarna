"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { scanevent } from "@/lib/scanevent";

/**
 * ScanEvent visit counter: one hit per page viewed (first load and every page change), shown to the organiser
 * in the ScanEvent Manager (Site web → visits). Sent only from the real site, never from localhost or a preview build.
 */
export function ScanEventPixel() {
  const pathname = usePathname();
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (/^(localhost|127\.|\[::1\])/.test(window.location.hostname)) return;
    const img = new Image(1, 1);
    img.referrerPolicy = "no-referrer-when-downgrade"; // lets the Manager see which page was visited
    img.src = `${scanevent.pixelUrl}&_=${Date.now()}`;
  }, [pathname]);
  return null;
}
