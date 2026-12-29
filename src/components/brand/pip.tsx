/**
 * Pip — the shared NeuroNest mascot sparrow, drawn as pure SVG.
 * Safe to use in server components.
 */

import { cn } from "@/lib/utils";

/** Pip's palette — the same family of colours as the brand mark (public/logo.svg). */
export const PIP_COLORS = {
  ink: "#1F3639",
  cream: "#FBF5E6",
  belly: "#EFE2C6",
  orange: "#E0A23B",
  orangeLight: "#EDB95A",
  brown: "#8C5E28",
  brownLight: "#A8763A",
  beak: "#E59F38",
  beakDark: "#C9822A",
  cheek: "#E3976B",
  tear: "#38bdf8",
} as const;

export type PipVisualProfile = "standard" | "cvi" | "cvd" | "gentle";
type PipPalette = Record<keyof typeof PIP_COLORS, string>;

export const PIP_PALETTES: Record<PipVisualProfile, PipPalette> = {
  standard: PIP_COLORS,
  cvi: {
    ink: "#0A0A0A",
    cream: "#FFE600",
    belly: "#FFF380",
    orange: "#FFFFFF",
    orangeLight: "#FFF9C4",
    brown: "#CCB700",
    brownLight: "#FFE600",
    beak: "#FFFFFF",
    beakDark: "#E6D000",
    cheek: "#FFFFFF",
    tear: "#FFFFFF",
  },
  cvd: {
    ink: "#1F3639",
    cream: "#FDF6E3",
    belly: "#EFE4C8",
    orange: "#E69F00",
    orangeLight: "#F0E442",
    brown: "#0072B2",
    brownLight: "#56B4E9",
    beak: "#D55E00",
    beakDark: "#A64800",
    cheek: "#CC79A7",
    tear: "#56B4E9",
  },
  gentle: {
    ink: "#3A2E2A",
    cream: "#FBF5E6",
    belly: "#EFE6D6",
    orange: "#E7B369",
    orangeLight: "#EED09D",
    brown: "#9A7E60",
    brownLight: "#B3997C",
    beak: "#DC9A64",
    beakDark: "#C48350",
    cheek: "#E39AAB",
    tear: "#77AF9E",
  },
};

export type PipPose = "stand" | "wave" | "cheer";
export type PipMood = "content" | "happy" | "sad" | "cross" | "worried";

export interface PipShapeProps {
  /** stand: wings resting · wave: one wing says hello · cheer: both wings up. */
  pose?: PipPose;
  /** The face. `content` is Pip's everyday look. */
  mood?: PipMood;
  /** Beak open (eating, calling out). */
  beakOpen?: boolean;
  /** Adds a light halo so Pip reads on dark, high-contrast backgrounds. */
  highContrast?: boolean;
  /** Visual accessibility profile palette override. */
  visualProfile?: PipVisualProfile;
  /** Animate raised wings (nn-site-wave). Default true. */
  animateWings?: boolean;
}

/* A raised wing in its own local box (≈ 24×31), hinged at its lower right. */
function RaisedWing({ animate, delay, c }: { animate: boolean; delay?: string; c: PipPalette }) {
  return (
    <g
      className={animate ? "nn-site-wave" : undefined}
      style={{ transformOrigin: "80% 95%", animationDelay: delay }}
    >
      <path
        d="M16 30 C6 26 0 16 2 6 C4 0 10 0 14 4 C20 10 24 20 22 28 C21 31 19 31 16 30 Z"
        fill={c.brownLight}
        stroke={c.ink}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M8 8 C12 12 15 18 16 24" stroke={c.brown} strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
  );
}

function Eyes({ mood, c }: { mood: PipMood; c: PipPalette }) {
  if (mood === "happy") {
    return (
      <g stroke={c.ink} strokeWidth="3.6" strokeLinecap="round" fill="none">
        <path d="M43 62 Q48 54 53 62" />
        <path d="M67 62 Q72 54 77 62" />
      </g>
    );
  }
  if (mood === "worried") {
    return (
      <>
        <circle cx="48" cy="60" r="6" fill="#fff" stroke={c.ink} strokeWidth="2" />
        <circle cx="72" cy="60" r="6" fill="#fff" stroke={c.ink} strokeWidth="2" />
        <circle cx="48" cy="61.5" r="2.8" fill={c.ink} />
        <circle cx="72" cy="61.5" r="2.8" fill={c.ink} />
      </>
    );
  }
  // content / sad / cross: round dot eyes with a highlight (sad looks down a touch)
  const cy = mood === "sad" ? 61.5 : 60;
  return (
    <>
      <circle cx="48" cy={cy} r="4" fill={c.ink} />
      <circle cx="46.8" cy={cy - 1.4} r="1.3" fill="#fff" />
      <circle cx="72" cy={cy} r="4" fill={c.ink} />
      <circle cx="70.8" cy={cy - 1.4} r="1.3" fill="#fff" />
    </>
  );
}

function Brows({ mood, c }: { mood: PipMood; c: PipPalette }) {
  if (mood === "cross") {
    return (
      <g stroke={c.ink} strokeWidth="3.6" strokeLinecap="round">
        <path d="M40 49 L54 54.5" />
        <path d="M80 49 L66 54.5" />
      </g>
    );
  }
  if (mood === "sad" || mood === "worried") {
    return (
      <g stroke={c.ink} strokeWidth="3.6" strokeLinecap="round">
        <path d="M40 53.5 L53 48.5" />
        <path d="M80 53.5 L67 48.5" />
      </g>
    );
  }
  return null;
}

function Beak({ open, c }: { open: boolean; c: PipPalette }) {
  if (open) {
    return (
      <>
        <path d="M55 72 L65 72 L60 80 Z" fill={c.beakDark} stroke={c.ink} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M53.5 64.5 L66.5 64.5 L60 71 Z" fill={c.beak} stroke={c.ink} strokeWidth="2.5" strokeLinejoin="round" />
      </>
    );
  }
  return <path d="M54 66 L66 66 L60 73 Z" fill={c.beak} stroke={c.ink} strokeWidth="2.5" strokeLinejoin="round" />;
}

function Mouth({ mood, c }: { mood: PipMood; c: PipPalette }) {
  const common = { stroke: c.ink, strokeWidth: 3.2, strokeLinecap: "round" as const, fill: "none" };
  if (mood === "sad") return <path d="M52.5 84 Q60 77.5 67.5 84" {...common} />;
  if (mood === "cross") return <path d="M52.5 81.5 L67.5 81.5" {...common} />;
  if (mood === "worried") return <path d="M51 82 Q55.5 78 60 82 Q64.5 86 69 82" {...common} />;
  return null;
}

/** The bare Pip drawing in a 120×120 box — compose it inside any SVG. */
export function PipShape({
  pose = "stand",
  mood = "content",
  beakOpen = false,
  highContrast = false,
  visualProfile = "standard",
  animateWings = true,
}: PipShapeProps) {
  const c = PIP_PALETTES[visualProfile] ?? PIP_PALETTES.standard;
  const showHalo = highContrast || visualProfile === "cvi";
  const leftUp = pose === "wave" || pose === "cheer";
  const rightUp = pose === "cheer";
  return (
    <>
      {showHalo && (
        <ellipse cx="60" cy="66" rx="37" ry="39" fill="none" stroke="#ffffff" strokeWidth="3.5" />
      )}
      {/* little feet */}
      <g stroke={c.beak} strokeWidth="3" strokeLinecap="round">
        <path d="M52 100 L50 108 M50 108 L45 110 M50 108 L54 111" />
        <path d="M68 100 L70 108 M70 108 L65 111 M70 108 L75 110" />
      </g>
      {/* tail */}
      <path
        d="M88 72 C98 66 106 60 112 58 C115 57 116 61 112 65 C106 71 98 77 90 81 Z"
        fill={c.brown}
        stroke={c.ink}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* round body */}
      <ellipse cx="60" cy="66" rx="34" ry="36" fill={c.cream} stroke={c.ink} strokeWidth="3" />
      {/* belly */}
      <path d="M34 78 C42 96 78 96 86 78 C80 92 40 92 34 78 Z" fill={c.belly} />
      <ellipse cx="60" cy="80" rx="20" ry="15" fill={c.belly} />
      {/* warm cap + back */}
      <path
        d="M27 58 C28 40 42 30 60 30 C78 30 92 42 93 60 C84 52 72 50 60 52 C48 50 36 52 27 58 Z"
        fill={c.orange}
        stroke={c.ink}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M40 38 C46 34 54 33 60 34 C53 36 46 38 40 42 Z" fill={c.orangeLight} opacity="0.8" />
      {/* head tuft */}
      <path d="M58 31 C56 23 60 19 64 21 C62 24 62 27 63 31 Z" fill={c.orange} stroke={c.ink} strokeWidth="2.5" strokeLinejoin="round" />
      <Brows mood={mood} c={c} />
      <Eyes mood={mood} c={c} />
      {/* cheeks */}
      <ellipse cx="41" cy="68" rx="4.5" ry="2.8" fill={c.cheek} opacity={mood === "happy" ? 0.75 : 0.5} />
      <ellipse cx="79" cy="68" rx="4.5" ry="2.8" fill={c.cheek} opacity={mood === "happy" ? 0.75 : 0.5} />
      <Beak open={beakOpen} c={c} />
      <Mouth mood={mood} c={c} />
      {mood === "sad" && <path d="M70 65.5 Q74 73 70 76.5 Q66 73 70 65.5 Z" fill={c.tear} stroke={c.ink} strokeWidth="1.2" />}
      {/* right wing — resting, or raised (mirrored, positioned outer / animated inner) */}
      {rightUp ? (
        <g transform="translate(106 44) scale(-1 1)">
          <RaisedWing animate={animateWings} delay="-1.2s" c={c} />
        </g>
      ) : (
        <path
          d="M80 66 C90 66 96 74 94 84 C90 90 82 90 78 84 C75 79 75 70 80 66 Z"
          fill={c.brownLight}
          stroke={c.ink}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {/* left wing — resting, or raised in a hello */}
      {leftUp ? (
        <g transform="translate(14 44)">
          <RaisedWing animate={animateWings} c={c} />
        </g>
      ) : (
        <path
          d="M40 66 C30 66 24 74 26 84 C30 90 38 90 42 84 C45 79 45 70 40 66 Z"
          fill={c.brownLight}
          stroke={c.ink}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
    </>
  );
}

export interface PipProps extends PipShapeProps {
  className?: string;
  /** Width/height in px (or any CSS length). Leave unset to size with `className`. */
  size?: number | string;
  /**
   * Accessible name. When given, the svg is role="img" with this label;
   * otherwise Pip is decorative (aria-hidden) and nearby text carries meaning.
   */
  label?: string;
}

/** Pip as a standalone <svg>. Decorative unless `label` is set. */
export function Pip({ className, size, label, ...shape }: PipProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={cn("shrink-0 overflow-visible", className)}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      focusable="false"
    >
      <PipShape {...shape} />
    </svg>
  );
}
