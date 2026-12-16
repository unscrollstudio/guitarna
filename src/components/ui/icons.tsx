import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 20): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
});

/** Directional: add className="flip-rtl" where it should mirror in RTL. */
export const ArrowIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);
export const ExternalIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);
export const PinIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
export const CalendarIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <rect x="3.5" y="5" width="17" height="15" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </svg>
);
export const ClockIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);
export const PhoneIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M5 4h3.5l1.5 4-2.2 1.4a11 11 0 0 0 5 5L14.2 12l4 1.5V17a2 2 0 0 1-2 2A13 13 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </svg>
);
export const MailIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);
export const DownloadIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  </svg>
);
export const MenuIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M4 8h16M4 16h16" />
  </svg>
);
export const CloseIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const CheckIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
export const PlusIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const WhatsAppIcon = ({ size = 24, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable={false} {...p}>
    <path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.91-7.01Zm-7.01 15.24h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
  </svg>
);
export const InstagramIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
  </svg>
);
export const TikTokIcon = ({ size = 20, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable={false} {...p}>
    <path d="M16.6 3c.3 2.2 1.6 3.6 3.9 3.8v2.6c-1.4.1-2.6-.3-3.9-1.1v5.3c0 6.6-7.3 8.7-10.2 4-1.9-3-.7-8.3 5.4-8.5v2.8c-.5.1-1 .2-1.4.4-1.4.5-2.2 1.4-2 3 .4 3 6 3.9 5.5-2V3h2.7Z" />
  </svg>
);
export const FacebookIcon = ({ size = 20, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable={false} {...p}>
    <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z" />
  </svg>
);

/* ---------------------------------------------------------- instrument line icons */
export const AcousticIcon = ({ size = 48, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable={false} {...p}>
    <path d="M44 6l6 6-3 1-12 12" />
    <path d="M35 25c-3-1-6 0-8 2-2 2-2 4-4 5-3 1-6 1-8 4-4 5-1 12 3 16s11 7 16 3c3-2 3-5 4-8 1-2 3-2 5-4 2-2 3-5 2-8" />
    <circle cx="28" cy="38" r="4" />
    <path d="M19 47l5-5M47 9l3 3" />
  </svg>
);
export const ElectricIcon = ({ size = 48, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable={false} {...p}>
    <path d="M47 5l7 7-4 2-13 13" />
    <path d="M37 27l-6 1c-2-4-7-5-10-2l-1 5c-4 1-8 4-8 9 0 6 6 12 12 12 5 0 8-4 9-8l5-1c3-3 2-8-2-10l1-6" />
    <path d="M22 37l5 5M25 34l5 5" />
    <circle cx="20" cy="46" r="1.2" />
  </svg>
);
export const MandoleIcon = ({ size = 48, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable={false} {...p}>
    <path d="M45 5l7 7-3 2-11 11" />
    <path d="M38 25c3 3 3 9-1 15-6 9-17 15-22 10S16 33 25 27c6-4 10-5 13-2Z" />
    <path d="M24 40l3-6 6-3-3 6-6 3Z" />
    <path d="M18 48l4-4" />
  </svg>
);
export const MicIcon = ({ size = 48, ...p }: P) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable={false} {...p}>
    <rect x="24" y="6" width="16" height="28" rx="8" />
    <path d="M24 18h6M24 24h6M34 18h6M34 24h6" />
    <path d="M18 28c0 8 6 14 14 14s14-6 14-14M32 42v12M24 56h16" />
  </svg>
);

/* ---------------------------------------------------------- key-number icons (24px grid, 1.75 stroke) */
/** A small crowd: three people, the middle one in front. */
export const CrowdIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <circle cx="12" cy="8" r="3" />
    <path d="M6.5 19.5a5.5 5.5 0 0 1 11 0" />
    <circle cx="5" cy="9.5" r="2.2" />
    <path d="M1.75 17.5a3.6 3.6 0 0 1 4.9-3.35" />
    <circle cx="19" cy="9.5" r="2.2" />
    <path d="M22.25 17.5a3.6 3.6 0 0 0-4.9-3.35" />
  </svg>
);
/** A guitar resting on its stand (exhibitors). */
export const GuitarStandIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <path d="M11 1.75h2v3.5h-2z" />
    <path d="M12 5.25v4" />
    <path d="M12 9.25c-1.85 0-3.1 1.15-3.1 2.7 0 .85.35 1.45.85 1.95-1.35.6-2.3 1.85-2.3 3.4 0 2.2 2 3.85 4.55 3.85s4.55-1.65 4.55-3.85c0-1.55-.95-2.8-2.3-3.4.5-.5.85-1.1.85-1.95 0-1.55-1.25-2.7-3.1-2.7Z" />
    <circle cx="12" cy="16.6" r="1.1" />
    <path d="M8.2 20.1 6.3 22.6M15.8 20.1l1.9 2.5M12 21.1v1.5" />
  </svg>
);
/** A calendar page showing "02": the 2nd edition. */
export const EditionIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}>
    <rect x="3.5" y="5" width="17" height="15" rx="2" />
    <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    <rect x="7.1" y="12" width="3.6" height="5.6" rx="1.8" />
    <path d="M13.3 13.3c.2-.8.85-1.3 1.65-1.3.9 0 1.6.6 1.6 1.5 0 .6-.3 1.05-.8 1.55l-2.45 2.55h3.35" />
  </svg>
);
