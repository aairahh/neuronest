/**
 * Hand-drawn SVG illustrations used across the NeuroNest site surfaces.
 * Pure SVG, no hooks, no client JS, no external images.
 */

import { Pip, PipShape, PIP_COLORS } from "@/components/brand/pip";
import { cn } from "@/lib/utils";

/* Pip — the one shared mascot drawing (src/components/brand/pip.tsx). */
const INK = PIP_COLORS.ink;
const BROWN = PIP_COLORS.brown;

/** Pip — a friendly, round sparrow. `wave` raises one wing in a gentle hello. */
export function PipBird({ className, wave = false }: { className?: string; wave?: boolean }) {
  return <Pip pose={wave ? "wave" : "stand"} className={cn("h-24 w-24", className)} />;
}

/** A soft, organic background blob. Colour comes from `currentColor`. */
export function Blob({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={cn("pointer-events-none text-amber-200/60", className)}
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M43.3 -59.1C55.4 -50.4 64.1 -36.6 69.3 -21.2C74.5 -5.9 76.2 11 70.4 24.6C64.6 38.2 51.3 48.4 37 56.6C22.7 64.8 7.4 71 -8.8 72.5C-25 74 -42.1 70.8 -53.4 60.7C-64.7 50.6 -70.2 33.6 -71.9 16.8C-73.6 0 -71.5 -16.7 -63.9 -30C-56.3 -43.3 -43.2 -53.2 -29.6 -61.4C-16 -69.6 -2 -76.1 11.3 -74.8C24.6 -73.5 31.2 -67.8 43.3 -59.1Z"
        transform="translate(100 100)"
      />
    </svg>
  );
}

function Cloud({ x, y, scale = 1, delay = "0s" }: { x: number; y: number; scale?: number; delay?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="nn-site-drift" style={{ animationDelay: delay }}>
        <path
          d="M10 40 C0 40 0 24 12 22 C12 8 32 4 38 16 C44 4 66 6 66 22 C80 20 82 40 68 40 Z"
          fill="#ffffff"
          opacity="0.95"
        />
      </g>
    </g>
  );
}

function Flower({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="nn-site-sway">
        <path d="M0 0 L0 -18" stroke="#5b8c4a" strokeWidth="2.5" strokeLinecap="round" />
        <g transform="translate(0 -22)">
          <circle cx="-4" cy="0" r="4" fill={color} />
          <circle cx="4" cy="0" r="4" fill={color} />
          <circle cx="0" cy="-4" r="4" fill={color} />
          <circle cx="0" cy="4" r="4" fill={color} />
          <circle cx="0" cy="0" r="2.6" fill="#fde68a" />
        </g>
      </g>
    </g>
  );
}

/**
 * The hero picture: a sunny, cosy hillside — sun, drifting clouds, a round
 * tree, flowers, a nest, and Pip waving hello from the grass.
 */
export function HeroScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 480"
      className={cn("block h-auto w-full", className)}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="nn-hero-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cdeaf7" />
          <stop offset="65%" stopColor="#fdf1dc" />
          <stop offset="100%" stopColor="#ffe7c7" />
        </linearGradient>
        <radialGradient id="nn-hero-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="100%" stopColor="#fcc54e" />
        </radialGradient>
      </defs>

      <rect width="640" height="480" fill="url(#nn-hero-sky)" />

      {/* sun with slowly turning rays */}
      <g transform="translate(520 96)">
        <g className="nn-site-spin">
          {Array.from({ length: 12 }, (_, i) => (
            <rect
              key={i}
              x="-4"
              y="-74"
              width="8"
              height="20"
              rx="4"
              fill="#fcd34d"
              opacity="0.85"
              transform={`rotate(${i * 30})`}
            />
          ))}
        </g>
        <circle r="46" fill="url(#nn-hero-sun)" />
        <circle cx="-14" cy="-4" r="3.5" fill="#b45309" opacity="0.7" />
        <circle cx="14" cy="-4" r="3.5" fill="#b45309" opacity="0.7" />
        <path d="M-12 12 Q0 22 12 12" stroke="#b45309" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
      </g>

      <Cloud x={60} y={60} scale={1.3} />
      <Cloud x={260} y={36} scale={0.9} delay="-5s" />
      <Cloud x={380} y={140} scale={0.7} delay="-9s" />

      {/* far hill */}
      <path d="M0 330 C120 260 250 270 360 310 C450 340 560 280 640 300 L640 480 L0 480 Z" fill="#bfe0a3" />
      {/* tree on the far hill */}
      <g transform="translate(112 300)">
        <rect x="-8" y="-70" width="16" height="74" rx="6" fill="#9a6a3a" />
        <g transform="translate(0 -88)">
          <g className="nn-site-sway">
            <circle cx="0" cy="0" r="44" fill="#7fbf6a" />
            <circle cx="-30" cy="14" r="28" fill="#8fcb78" />
            <circle cx="30" cy="12" r="30" fill="#73b25f" />
            <circle cx="-12" cy="-8" r="6" fill="#f87171" />
            <circle cx="16" cy="6" r="6" fill="#f87171" />
            <circle cx="-26" cy="22" r="5" fill="#f87171" />
          </g>
        </g>
      </g>

      {/* near hill */}
      <path d="M0 400 C140 350 300 360 420 392 C520 418 590 380 640 372 L640 480 L0 480 Z" fill="#94cf7a" />

      <Flower x={230} y={410} color="#f9a8d4" />
      <Flower x={262} y={420} color="#fdba74" />
      <Flower x={560} y={410} color="#c4b5fd" />
      <Flower x={590} y={424} color="#f9a8d4" />

      {/* a soft ball in the grass */}
      <g transform="translate(470 420)">
        <circle r="20" fill="#60a5fa" />
        <path d="M-20 0 A20 20 0 0 0 20 0" fill="#fbbf24" />
        <circle cx="-7" cy="-8" r="4" fill="#fff" opacity="0.6" />
      </g>

      {/* nest + Pip, gently bobbing, waving hello */}
      <g transform="translate(300 262) scale(1.45)">
        <g className="nn-site-bob">
          <PipShape pose="wave" />
          {/* nest cradling Pip's feet */}
          <path
            d="M18 98 C36 112 84 112 102 98 C104 116 88 126 60 126 C32 126 16 116 18 98 Z"
            fill={BROWN}
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <g stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.6">
            <path d="M30 108 Q44 114 58 110" fill="none" />
            <path d="M62 114 Q78 116 92 108" fill="none" />
          </g>
        </g>
      </g>

      {/* hearts floating up */}
      <g transform="translate(262 214)">
        <g className="nn-site-float">
          <path d="M0 6 C-8 -2 -14 6 0 16 C14 6 8 -2 0 6 Z" fill="#fb7185" />
        </g>
      </g>
      <g transform="translate(486 250) scale(0.8)">
        <g className="nn-site-float" style={{ animationDelay: "-2s" }}>
          <path d="M0 6 C-8 -2 -14 6 0 16 C14 6 8 -2 0 6 Z" fill="#fda4af" />
        </g>
      </g>
    </svg>
  );
}
