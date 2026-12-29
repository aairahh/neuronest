"use client";

import { useEffect, useMemo, useState } from "react";
import { Pause, Play, Sparkles } from "lucide-react";
import { Pip } from "@/components/brand/pip";
import { LottiePlayer, SpritePlayer } from "@/components/kidmode/lottie-player";
import { Blob, PipBird } from "@/components/site/illustrations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  VISUAL_PROFILES,
  loadManifest,
  type ManifestEntry,
  type VisualProfile,
} from "@/lib/animation";
import { cn } from "@/lib/utils";

const PREVIEWS = [
  {
    src: "/previews/compare_pip_wave_v2.png",
    title: "Pip wave — v2 remake",
    note: "Old vs new motion comparison",
  },
  {
    src: "/previews/compare_pip_idle_v2.png",
    title: "Pip idle — v2 remake",
    note: "Old vs new motion comparison",
  },
  {
    src: "/previews/compare_ns_peekaboo_v2.png",
    title: "Peekaboo — v2 remake",
    note: "Old vs new motion comparison",
  },
  {
    src: "/previews/compare_ns_breathe_v2.png",
    title: "Breathe — v2 remake",
    note: "Old vs new motion comparison",
  },
];

export function Showcase() {
  const [assets, setAssets] = useState<ManifestEntry[]>([]);
  const [profile, setProfile] = useState<VisualProfile>("standard");
  const [selectedLottie, setSelectedLottie] = useState("pip-idle");
  const [selectedSprite, setSelectedSprite] = useState("alive-apple");
  const [calmMotion, setCalmMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(62);
  const [gentleMode, setGentleMode] = useState(true);

  useEffect(() => {
    let active = true;
    loadManifest()
      .then((m) => {
        if (active) setAssets(m.assets);
      })
      .catch(() => {
        if (active) setAssets([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const lottieAssets = useMemo(
    () => assets.filter((a) => a.kind === "lottie"),
    [assets],
  );
  const spriteAssets = useMemo(
    () => assets.filter((a) => a.kind === "sprite"),
    [assets],
  );

  const selectedLottieLabel =
    lottieAssets.find((a) => a.id === selectedLottie)?.id ?? selectedLottie;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8">
      <header className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-10">
        <Blob className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 text-amber-200/60" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-3">
              <PipBird wave className="h-16 w-16 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  NeuroNest
                </p>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  UI &amp; Animation Showcase
                </h1>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              An interactive look at the NeuroNest experience: shared brand
              artwork, accessible UI primitives, the Lottie &amp; sprite
              animation layer, and the v2 animation remakes.
            </p>
            <p className="text-xs text-muted-foreground">
              Built with Next.js, React, Tailwind CSS and sensory-friendly
              design tokens for children and caregivers.
            </p>
          </div>
          <div className="flex shrink-0 items-center justify-center rounded-2xl bg-secondary/60 p-4">
            <Pip pose="cheer" className="h-28 w-28" />
          </div>
        </div>
      </header>

      <Tabs defaultValue="animations" className="w-full">
        <TabsList>
          <TabsTrigger value="animations">Animations</TabsTrigger>
          <TabsTrigger value="components">UI components</TabsTrigger>
          <TabsTrigger value="remakes">v2 remakes</TabsTrigger>
        </TabsList>

        <TabsContent value="animations" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Animation asset layer
              </CardTitle>
              <CardDescription>
                Pick an asset and a sensory palette profile. Playback honours
                reduced-motion and lets a touch pause the animation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                {(Object.keys(VISUAL_PROFILES) as VisualProfile[]).map((key) => (
                  <Button
                    key={key}
                    size="sm"
                    variant={profile === key ? "default" : "outline"}
                    onClick={() => setProfile(key)}
                  >
                    {VISUAL_PROFILES[key].label}
                  </Button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                {VISUAL_PROFILES[profile].hint}
              </p>

              <Separator />

              <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
                <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border bg-secondary/30 p-6">
                  <div className="grid h-64 w-64 place-items-center rounded-2xl bg-white/70 shadow-inner">
                    <LottiePlayer
                      id={selectedLottie}
                      profile={profile}
                      calmMotion={calmMotion}
                      paused={paused}
                      alt={`Lottie preview: ${selectedLottieLabel}`}
                      className="h-60 w-60"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <Badge variant="secondary">{selectedLottieLabel}</Badge>
                    <Badge variant="outline">{profile}</Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPaused((p) => !p)}
                      disabled={calmMotion}
                    >
                      {paused ? (
                        <>
                          <Play className="h-4 w-4" /> Resume
                        </>
                      ) : (
                        <>
                          <Pause className="h-4 w-4" /> Pause
                        </>
                      )}
                    </Button>
                    <label className="flex items-center gap-2 text-sm">
                      <Switch
                        checked={calmMotion}
                        onCheckedChange={setCalmMotion}
                      />
                      Calm key-pose
                    </label>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-xl border p-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Sprite sample
                    </p>
                    <div className="flex flex-col items-center gap-2">
                      <SpritePlayer
                        id={selectedSprite}
                        profile={profile}
                        calmMotion={calmMotion}
                        paused={paused}
                        alt={`Sprite preview: ${selectedSprite}`}
                        className="h-32 w-32"
                      />
                      <select
                        className="w-full rounded-md border bg-background px-2 py-1 text-xs"
                        value={selectedSprite}
                        onChange={(e) => setSelectedSprite(e.target.value)}
                      >
                        {spriteAssets.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.id}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="rounded-xl border p-3 text-xs text-muted-foreground">
                    <p className="font-semibold text-foreground">Assets loaded</p>
                    <p className="mt-1">
                      {lottieAssets.length} Lottie · {spriteAssets.length} sprite
                      sheets
                    </p>
                    <p className="mt-1">
                      Palette profiles: standard, high-contrast (CVI),
                      colour-blind friendly (CVD), gentle.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Lottie assets
                </p>
                <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto rounded-xl border p-3">
                  {lottieAssets.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        setSelectedLottie(a.id);
                        setPaused(false);
                      }}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs transition-colors",
                        selectedLottie === a.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background hover:bg-secondary",
                      )}
                    >
                      {a.id}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="components" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Buttons &amp; badges</CardTitle>
                <CardDescription>
                  Shared shadcn/ui primitives with NeuroNest theme tokens.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Button>Primary action</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="destructive">Destructive</Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge>Default</Badge>
                  <Badge variant="secondary">Secondary</Badge>
                  <Badge variant="outline">Outline</Badge>
                  <Badge variant="destructive">Attention</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Progress &amp; controls</CardTitle>
                <CardDescription>
                  Accessible form and progress controls.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Activity progress</span>
                    <span className="font-medium">{progress}%</span>
                  </div>
                  <Progress value={progress} />
                  <input
                    aria-label="Progress value"
                    type="range"
                    min={0}
                    max={100}
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full accent-[var(--primary)]"
                  />
                </div>
                <Separator />
                <label className="flex items-center justify-between gap-4 text-sm">
                  <span>
                    <span className="font-medium">Gentle presentation</span>
                    <span className="block text-xs text-muted-foreground">
                      Lower contrast, calmer pacing
                    </span>
                  </span>
                  <Switch
                    checked={gentleMode}
                    onCheckedChange={setGentleMode}
                  />
                </label>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Typography &amp; surfaces</CardTitle>
                <CardDescription>
                  Warm paper-like tokens, rounded cards and accessible type.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <h3 className="text-2xl font-bold tracking-tight">
                  Caregiver-friendly by default
                </h3>
                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  Components use the shared palette, generous touch targets and
                  reduced-motion-safe animation helpers.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <div className="rounded-xl border bg-secondary/40 px-4 py-3 text-sm">
                    Warm background
                  </div>
                  <div className="rounded-xl border bg-(--primary)/10 px-4 py-3 text-sm">
                    Primary highlight
                  </div>
                  <div className="rounded-xl border bg-muted px-4 py-3 text-sm">
                    Muted surface
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="remakes" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>v2 animation remakes</CardTitle>
              <CardDescription>
                1200px old vs new comparison renders from the animation remake
                pass.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              {PREVIEWS.map((p) => (
                <figure key={p.src} className="overflow-hidden rounded-2xl border bg-secondary/20">
                  <img
                    src={p.src}
                    alt={`${p.title} — ${p.note}`}
                    className="h-auto w-full"
                    loading="lazy"
                  />
                  <figcaption className="space-y-1 border-t bg-card p-3">
                    <p className="text-sm font-medium">{p.title}</p>
                    <p className="text-xs text-muted-foreground">{p.note}</p>
                  </figcaption>
                </figure>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <footer className="border-t pt-6 text-xs text-muted-foreground">
        <p>NeuroNest — AI home-therapy companion. © 2026 NeuroNest. All rights reserved.</p>
      </footer>
    </main>
  );
}
