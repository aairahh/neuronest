"use client";

/**
 * LottiePlayer / SpritePlayer — renderers for the shipped animation assets.
 * Supports per-profile palette patching, calm/reduced-motion key poses,
 * pause/resume and touch-to-pause interaction.
 */

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import lottie, { type AnimationItem } from "lottie-web";
import {
  loadLottie,
  loadManifest,
  spriteFramePosition,
  spriteSidecar,
  spriteUrl,
  type SpriteGrid,
  type VisualProfile,
} from "@/lib/animation";
import { cn } from "@/lib/utils";

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export interface LottiePlayerProps {
  /** Manifest asset id, e.g. "pip-celebrate" or "ns-ball". */
  id: string;
  profile?: VisualProfile;
  /** Override the manifest's loop flag. */
  loop?: boolean;
  /** Calm-motion switch -> key pose only (also automatic under reduced-motion). */
  calmMotion?: boolean;
  className?: string;
  /** Never ship an animation without alt text (a11y). */
  alt: string;
  onComplete?: () => void;
  paused?: boolean;
}

export function LottiePlayer({
  id,
  profile = "standard",
  loop,
  calmMotion = false,
  className,
  alt,
  onComplete,
  paused = false,
}: LottiePlayerProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationItem | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const reduced = usePrefersReducedMotion();
  const calm = calmMotion || reduced;
  // keep the latest callback + paused flag reachable from the load effect
  // without re-running the whole Lottie load when the parent re-renders (ref
  // updates live in their own post-commit effect — never during render)
  const pausedRef = useRef(paused);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    pausedRef.current = paused;
    onCompleteRef.current = onComplete;
  });

  useEffect(() => {
    let cancelled = false;
    let anim: AnimationItem | null = null;
    (async () => {
      try {
        const [json, manifest] = await Promise.all([loadLottie(id, profile), loadManifest()]);
        if (cancelled || !boxRef.current) return;
        setErr(null); // past the async boundary — clearing a stale error is rule-safe
        // loop defaults to the MANIFEST's authored value (pip-idle loops,
        // pip-celebrate doesn't) instead of a blanket true.
        const manifestLoop = manifest.assets.find(
          (a) => a.id === id && a.kind === "lottie",
        )?.loop;
        anim = lottie.loadAnimation({
          container: boxRef.current,
          renderer: "svg",
          loop: loop ?? manifestLoop ?? false,
          autoplay: !calm && !pausedRef.current,
          animationData: json,
          rendererSettings: {
            progressiveLoad: false,
            hideOnTransparent: true,
          },
        });
        // render ONLY the asset's authored frames (12/24fps) — without
        // this lottie-web interpolates on every rAF (60–120Hz), which breaks
        // the authored "on twos" look and exceeds the 30fps motion ceiling.
        anim.setSubframe(false);
        animRef.current = anim;
        if (calm) {
          // key pose = hold frame; no clock at all
          anim.goToAndStop(anim.totalFrames - 1, true);
        }
        anim.addEventListener("complete", () => onCompleteRef.current?.());
      } catch (e) {
        if (!cancelled) setErr(String((e as Error).message ?? e));
      }
    })();
    return () => {
      cancelled = true;
      anim?.destroy();
      animRef.current = null;
    };
  }, [id, profile, calm, loop]);

  // pause/resume WITHOUT reloading — toggling `paused` used to destroy
  // and rebuild the whole animation, restarting it from frame 0.
  useEffect(() => {
    const anim = animRef.current;
    if (!anim || calm) return;
    if (paused) anim.pause();
    else anim.play();
  }, [paused, calm]);

  /* interaction rule: stop the instant a finger lands,
   * resume on lift — the child's touch always owns the motion. */
  const stop = () => animRef.current?.pause();
  const resume = () => {
    if (!calm && !paused) animRef.current?.play();
  };

  return (
    <div
      ref={boxRef}
      role="img"
      aria-label={alt}
      title={alt}
      className={cn("pointer-events-none relative select-none", className)}
      data-anim-id={id}
    >
      {err && (
        <div
          aria-hidden="true"
          className="grid h-full w-full place-items-center rounded-2xl bg-muted text-2xl"
        >
          🧸
        </div>
      )}
      {/* the touch rule: motion stops the instant a finger lands. The
       * container is pointer-events-none so lottie's inline svg can never
       * grab the pointer; the overlay below guarantees the rule. */}
      <span
        aria-hidden="true"
        className="pointer-events-auto absolute inset-0"
        onPointerDown={stop}
        onPointerUp={resume}
        onPointerLeave={resume}
        onPointerCancel={resume}
      />
    </div>
  );
}

/** Sprite player: row-major sheet playback via a rAF ticker (
 *  works for per-sheet frame counts, manifest loop flags and callbacks). */
export function SpritePlayer({
  id,
  profile = "standard",
  loop,
  calmMotion = false,
  className,
  alt,
  onComplete,
  paused = false,
}: LottiePlayerProps) {
  const [sheet, setSheet] = useState<string | null>(null);
  const [manifestLoop, setManifestLoop] = useState<boolean | null>(null);
  const [side, setSide] = useState<SpriteGrid | null>(null);
  const [frame, setFrame] = useState(0);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });
  const reduced = usePrefersReducedMotion();
  const calm = calmMotion || reduced;
  const frames = Math.max(1, side ? (side.frames ?? side.cols * side.rows) : 1);
  const shouldLoop = loop ?? manifestLoop ?? false;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [url, sc, manifest] = await Promise.all([
          spriteUrl(id, profile),
          spriteSidecar(id, profile),
          loadManifest(),
        ]);
        if (!cancelled) {
          setSheet(url);
          setManifestLoop(
            manifest.assets.find((a) => a.id === id && a.kind === "sprite")?.loop ?? false,
          );
          setSide({
            cols: sc.cols,
            rows: sc.rows,
            frames: sc.frames,
            cellW: sc.cellW,
            cellH: sc.cellH,
            fps: sc.fps,
          });
          setFrame(0);
          completedRef.current = false;
        }
      } catch {
        if (!cancelled) {
          setSheet(null);
          setManifestLoop(null);
          setSide(null);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, profile]);

  useEffect(() => {
    if (!side) return;
    if (calm || paused) return; // no ticker — the render shows the settled pose
    let request = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const elapsed = now - started;
      const raw = Math.floor((elapsed / 1000) * side.fps);
      const next = shouldLoop ? raw % frames : Math.min(raw, frames - 1);
      setFrame(next);
      if (!shouldLoop && raw >= frames - 1) {
        if (!completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current?.();
        }
        return;
      }
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
    // onComplete is read through a ref: an inline arrow from the parent
    // changes identity every render and used to restart the sprite.
  }, [side, calm, paused, shouldLoop, frames]);

  if (!sheet || !side) {
    return (
      <div role="img" aria-label={alt} className={cn("grid place-items-center", className)}>
        <span aria-hidden="true" className="opacity-40">
          🧸
        </span>
      </div>
    );
  }

  // calm/paused key pose = LAST frame (the "settled" pose) — derived at
  // render, not set in an effect (react-hooks/set-state-in-effect).
  const shownFrame = calm || paused ? frames - 1 : frame;
  const position = spriteFramePosition(shownFrame, side);
  const displaySize = 128;
  const style: React.CSSProperties = {
    width: side.cellW,
    height: side.cellH,
    backgroundImage: `url(${sheet})`,
    backgroundPosition: position.backgroundPosition,
    backgroundSize: position.backgroundSize,
    backgroundRepeat: "no-repeat",
    transform: `scale(${side.cellW > 0 ? displaySize / side.cellW : 1})`,
    transformOrigin: "top left",
  };
  return (
    <div
      role="img"
      aria-label={alt}
      data-sprite-id={id}
      data-sprite-frame={shownFrame}
      className={cn("relative overflow-hidden", className)}
      style={{ width: displaySize, height: displaySize }}
    >
      <div aria-hidden="true" style={style} />
    </div>
  );
}
