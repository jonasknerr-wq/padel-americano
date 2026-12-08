/**
 * Schlichte SVG-Symbole (statt Emojis, die je nach Gerät anders aussehen).
 * Strichstärke 2, Farbe = currentColor → passen zu allen Farbschemata.
 */
import type { ReactNode } from 'react';

function Svg({ children, size = 24, label }: { children: ReactNode; size?: number; label?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
      className="icon"
    >
      {children}
    </svg>
  );
}

type P = { size?: number; label?: string };

export const IconTimer = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="14" r="7" />
    <path d="M12 14V10.5M10 3h4M12 3v4M18.5 7.5l1.5-1.5" />
  </Svg>
);
export const IconTrophy = (p: P) => (
  <Svg {...p}>
    <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
    <path d="M8 6H5a2 2 0 0 0 0 3c.9.9 2 1.3 3.2 1.3M16 6h3a2 2 0 0 1 0 3c-.9.9-2 1.3-3.2 1.3M12 13v4M8.5 20h7M10 17h4v3h-4z" />
  </Svg>
);
export const IconList = (p: P) => (
  <Svg {...p}>
    <rect x="4" y="3.5" width="16" height="17" rx="2" />
    <path d="M8 8.5h8M8 12h8M8 15.5h5" />
  </Svg>
);
export const IconUsers = (p: P) => (
  <Svg {...p}>
    <circle cx="9" cy="8.5" r="3.2" />
    <path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
    <circle cx="16.5" cy="9.5" r="2.6" />
    <path d="M15.5 14.6c2.6-.3 4.5 1.3 5 4.4" />
  </Svg>
);
export const IconUndo = (p: P) => (
  <Svg {...p}>
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
  </Svg>
);
export const IconPlay = (p: P) => (
  <Svg {...p}>
    <path d="M7 4.5v15l12-7.5-12-7.5Z" fill="currentColor" />
  </Svg>
);
export const IconPause = (p: P) => (
  <Svg {...p}>
    <path d="M7.5 5v14M16.5 5v14" strokeWidth={3.2} />
  </Svg>
);
export const IconRestart = (p: P) => (
  <Svg {...p}>
    <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
    <path d="M4.5 4v4.5H9" />
  </Svg>
);
export const IconSkip = (p: P) => (
  <Svg {...p}>
    <path d="M5 5.5v13l9-6.5-9-6.5Z" fill="currentColor" />
    <path d="M18 5.5v13" strokeWidth={2.6} />
  </Svg>
);
export const IconShare = (p: P) => (
  <Svg {...p}>
    <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" />
    <path d="M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12" />
  </Svg>
);
export const IconHelp = (p: P) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.6 9.3a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2.1-2.4 3.7" />
    <circle cx="12" cy="17.2" r=".6" fill="currentColor" />
  </Svg>
);
/** Pause/Aussetzen: Kaffeebecher */
export const IconBench = (p: P) => (
  <Svg {...p}>
    <path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9Z" />
    <path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c0 1 1 1.3 1 2.3M12 3.5c0 1 1 1.3 1 2.3" />
  </Svg>
);
export const IconCourt = (p: P) => (
  <Svg {...p}>
    <rect x="4" y="3" width="16" height="18" rx="1.5" />
    <path d="M4 12h16M12 6v12" />
  </Svg>
);
