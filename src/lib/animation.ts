/**
 * NeuroNest animation asset layer — manifest registry, per-profile palette
 * patching, Lottie/sprite loaders and motion-safety constants.
 */

export type VisualProfile = "standard" | "cvi" | "cvd" | "gentle";

export const VISUAL_PROFILES: Record<VisualProfile, { label: string; hint: string }> = {
  standard: { label: "Standard warm", hint: "The default warm, calm palette." },
  cvi: {
    label: "High contrast (CVI)",
    hint: "Yellow on black, single salient object — best for cortical visual impairment.",
  },
  cvd: {
    label: "Colour-blind friendly",
    hint: "Okabe-Ito warm palette — safe for colour-vision differences.",
  },
  gentle: {
    label: "Gentle brightness",
    hint: "Softened, low-glow palette for light sensitivity.",
  },
};

/** Spec §2.4 palette map: role -> per-profile hex (+ `detail`). */
export const PALETTE_MAP: Record<string, Record<VisualProfile, string>> = {
  primary: { standard: "#E8A33D", cvi: "#FFE600", cvd: "#AD5E00", gentle: "#E7B369" },
  secondary: { standard: "#D97B29", cvi: "#FFFFFF", cvd: "#D55E00", gentle: "#DC9A64" },
  support1: { standard: "#3EA085", cvi: "#CCB700", cvd: "#009E73", gentle: "#77AF9E" },
  support2: { standard: "#E0708A", cvi: "#FFE600", cvd: "#9E477A", gentle: "#E39AAB" },
  success: { standard: "#4CAF87", cvi: "#FFFFFF", cvd: "#009E73", gentle: "#87C0A8" },
  ground: { standard: "#FFF6E9", cvi: "#0A0A0A", cvd: "#FDF6E3", gentle: "#FFF6E9" },
  ink: { standard: "#3A2E2A", cvi: "#FFFFFF", cvd: "#3A2E2A", gentle: "#3A2E2A" },
  white: { standard: "#FFFFFF", cvi: "#FFFFFF", cvd: "#FFFFFF", gentle: "#F6F1E7" },
  // Small dark marks drawn ON TOP of a fill (pupils, mouths, brows, noses,
  // hair). Outlines use `ink`, which turns WHITE in CVI (glowing outline on
  // black); before this role existed every pupil turned white-on-white in
  // CVI — the faces lost their eyes. The standard hex (#2E2421) is
  // deliberately distinct from ink so the hex-keyed patcher can tell the
  // two apart.
  detail: { standard: "#2E2421", cvi: "#0A0A0A", cvd: "#2E2421", gentle: "#2E2421" },
};

// ---------------------------------------------------------------- manifest

export interface ManifestEntry {
  id: string;
  kind: "lottie" | "sprite";
  file: string;
  dims: [number, number];
  fps: number;
  loop: boolean;
  variants: Partial<Record<VisualProfile, string>>;
}

export interface AnimationManifest {
  version: string;
  assets: ManifestEntry[];
}

let manifestPromise: Promise<AnimationManifest> | null = null;

/** Fetch + memoise the shipped asset manifest (one fetch per session). */
export function loadManifest(): Promise<AnimationManifest> {
  if (!manifestPromise) {
    manifestPromise = fetch("/animations/manifest.json").then((res) => {
      if (!res.ok) throw new Error(`manifest ${res.status}`);
      return res.json() as Promise<AnimationManifest>;
    });
    // a failed manifest fetch must not poison the memo — retry on next mount
    manifestPromise.catch(() => {
      manifestPromise = null;
    });
  }
  return manifestPromise;
}

const lottieCache = new Map<string, unknown>();

// ---------------------------------------------------------------- palette patch

function hexToRgb01(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    Math.round((parseInt(h.slice(0, 2), 16) / 255) * 10000) / 10000,
    Math.round((parseInt(h.slice(2, 4), 16) / 255) * 10000) / 10000,
    Math.round((parseInt(h.slice(4, 6), 16) / 255) * 10000) / 10000,
  ];
}

/** Map of standard-role hex -> target-profile rgb triplets.
 *  Covers the role hexes plus #FFFFFF (eye whites), which follows the white
 *  role per profile. */
function patchMap(profile: VisualProfile): Map<string, [number, number, number]> {
  const m = new Map<string, [number, number, number]>();
  for (const role of Object.keys(PALETTE_MAP)) {
    const std = PALETTE_MAP[role].standard.toLowerCase();
    const tgt = PALETTE_MAP[role][profile];
    if (std !== tgt.toLowerCase()) m.set(std, hexToRgb01(tgt));
  }
  const whiteStd = "#ffffff";
  if (!m.has(whiteStd) && PALETTE_MAP.white[profile].toLowerCase() !== whiteStd) {
    m.set(whiteStd, hexToRgb01(PALETTE_MAP.white[profile]));
  }
  return m;
}

/**
 * Patch every static fill/stroke colour in a parsed Lottie JSON per profile.
 * Animated colours are left alone (they were authored within safe ranges);
 * this walks the shape tree and remaps the standard role hexes.
 */
export function patchLottiePalette(obj: unknown, profile: VisualProfile): void {
  if (profile === "standard") return;
  const map = patchMap(profile);
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) {
      node.forEach(walk);
      return;
    }
    if (typeof node !== "object" || node === null) return;
    const n = node as Record<string, unknown>;
    if ((n.ty === "fl" || n.ty === "st") && n.c && typeof n.c === "object") {
      const c = n.c as { a?: number; k?: unknown };
      if (c.a === 0 && Array.isArray(c.k) && c.k.length >= 3) {
        const hex =
          "#" +
          (c.k as number[])
            .slice(0, 3)
            .map((v) =>
              Math.round(Math.min(1, Math.max(0, v)) * 255)
                .toString(16)
                .padStart(2, "0"),
            )
            .join("");
        const target = map.get(hex.toLowerCase());
        if (target) {
          // keep alpha component if present
          const alpha = (c.k as number[])[3];
          c.k = alpha !== undefined ? [...target, alpha] : [...target];
        }
      }
    }
    for (const v of Object.values(n)) walk(v);
  };
  walk(obj);
}

// ---------------------------------------------------------------- loaders

/** Fetch a Lottie asset, patch palette per visual profile, memoise.
 *  every caller gets a structuredClone of the cached JSON — lottie-web
 *  MUTATES the animationData it is handed (it applies its own transforms in
 *  place), so two players sharing one cached object corrupted each other. */
export async function loadLottie(id: string, profile: VisualProfile = "standard"): Promise<unknown> {
  const key = `${id}:${profile}`;
  const hit = lottieCache.get(key);
  if (hit) return structuredClone(hit);
  const { assets } = await loadManifest();
  const entry = assets.find((a) => a.id === id && a.kind === "lottie");
  if (!entry) throw new Error(`no lottie asset '${id}'`);
  const res = await fetch(`/${entry.file}`);
  if (!res.ok) throw new Error(`lottie fetch ${id}: ${res.status}`);
  const json = await res.json();
  patchLottiePalette(json, profile);
  lottieCache.set(key, json);
  return structuredClone(json);
}

/** Sprite sheet URL for the child's profile (variants are drawn files). */
export async function spriteUrl(id: string, profile: VisualProfile = "standard"): Promise<string> {
  const { assets } = await loadManifest();
  const entry = assets.find((a) => a.id === id && a.kind === "sprite");
  if (!entry) throw new Error(`no sprite asset '${id}'`);
  const want = entry.variants[profile === "gentle" ? "standard" : profile];
  return `/${want ?? entry.file}`;
}

export interface SpriteSidecar {
  cols: number;
  rows: number;
  /** explicit frame count when the sheet is not full (last row gaps). */
  frames?: number;
  cellW: number;
  cellH: number;
  fps: number;
  anchorX: number;
  anchorY: number;
}

/** the grid subset the sprite player needs (from a sidecar). */
export interface SpriteGrid {
  cols: number;
  rows: number;
  frames?: number;
  cellW: number;
  cellH: number;
  fps: number;
}

/** background-position/size for a row-major frame index. */
export function spriteFramePosition(frame: number, side: SpriteGrid) {
  const index = Math.max(0, Math.min(frame, (side.frames ?? side.cols * side.rows) - 1));
  const column = index % side.cols;
  const row = Math.floor(index / side.cols);
  return {
    backgroundPosition: `${-column * side.cellW}px ${-row * side.cellH}px`,
    backgroundSize: `${side.cols * side.cellW}px ${side.rows * side.cellH}px`,
  };
}

export async function spriteSidecar(
  id: string,
  profile: VisualProfile = "standard",
): Promise<SpriteSidecar> {
  const { assets } = await loadManifest();
  const entry = assets.find((a) => a.id === id && a.kind === "sprite");
  if (!entry) throw new Error(`no sprite asset '${id}'`);
  const suffix = profile === "gentle" ? "standard" : profile;
  const file = entry.variants[suffix] ?? entry.file;
  // .../id.variant.sprite.png -> sidecar id.variant.sprite.json
  const jsonPath = file.replace(/\.png$/, ".json");
  const res = await fetch(`/${jsonPath}`);
  if (!res.ok) throw new Error(`sidecar fetch ${id}: ${res.status}`);
  return res.json();
}

/** Motion-safety constants shared with the runtime. */
export const MOTION = {
  runtimeFps: 30,
  entranceMs: [600, 900] as const,
  tapFeedbackMs: [400, 600] as const,
  celebrationMaxMs: 2500,
  wobbleMaxMs: 800,
  oscillationDefaultHz: 1.5,
  oscillationCeilingHz: 3.0,
  headTiltMaxDeg: 15,
  propRotationMaxDeg: 45,
} as const;
