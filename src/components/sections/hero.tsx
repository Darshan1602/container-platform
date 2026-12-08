"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/button-link";
import type { HeroMotion } from "@/components/three/hero-scene";
import { hero } from "@/content/site";
import { useSplitReveal } from "@/hooks/use-split-reveal";
import { getDeviceTier, type DeviceTier } from "@/lib/device-tier";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Start the Three.js chunk as soon as this module evaluates (no waterfall). */
const loadHeroScene = () => import("@/components/three/hero-scene");
if (typeof window !== "undefined") void loadHeroScene();

const HeroScene = dynamic(loadHeroScene, { ssr: false });

/** Warm the browser cache before the Canvas mounts. */
const PRELOAD = [
  "/models/container-ship-lod2.glb",
  "/textures/waternormals.jpg",
  "/basis/basis_transcoder.wasm",
  "/basis/basis_transcoder.js",
] as const;

const ROUTE =
  "M1520,612 C1240,560 1010,700 760,640 S330,540 -80,600";

// Fictional voyage readout: leaving Rotterdam, heading west into the North Sea.
const VOYAGE = { lat: [51.95, 52.31], lon: [4.14, 2.86], knots: [6.2, 16.8], hdg: [274, 262] };

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDListElement>(null);
  const motion = useRef<HeroMotion>({ intro: 0, scroll: 0, pointerX: 0, pointerY: 0 });

  // Tier on first client render — don't wait an extra useEffect tick to mount WebGL.
  const [tier] = useState<DeviceTier>(() => getDeviceTier());
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const [sceneError, setSceneError] = useState<string | null>(null);

  const titleRef = useSplitReveal<HTMLHeadingElement>({ delay: 0.25, stagger: 0.07 });
  const supportRef = useSplitReveal<HTMLParagraphElement>({ delay: 0.9, stagger: 0.015 });

  // Kick off asset downloads immediately (parallel with React hydration).
  useEffect(() => {
    for (const href of PRELOAD) {
      void fetch(href, { credentials: "same-origin" }).catch(() => {});
    }
  }, []);

  // Stop rendering WebGL when the hero is off-screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onReady = useCallback(() => {
    setReady(true);
    setSceneError(null);
  }, []);
  const onSceneError = useCallback((message: string) => {
    setSceneError(message);
  }, []);

  // Entrance + scroll choreography.
  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      const q = gsap.utils.selector(sectionRef);

      if (reduce) {
        motion.current.intro = 1;
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "settle" } });
      tl.from(q("[data-hero-eyebrow]"), { autoAlpha: 0, y: 14, duration: 0.8 }, 0.1)
        .from(q("[data-hero-cta] > *"), { autoAlpha: 0, y: 18, duration: 0.9, stagger: 0.1 }, 1.3)
        .from(q("[data-route-line]"), { drawSVG: "0%", duration: 2.6, ease: "tow" }, 0.6)
        .from(q("[data-hud] > div"), { autoAlpha: 0, x: 12, duration: 0.7, stagger: 0.08 }, 1.6)
        .from(q("[data-cue-text]"), { autoAlpha: 0, y: -6, duration: 0.8 }, 2.2);

      const routePath = sectionRef.current?.querySelector<SVGPathElement>("[data-route-line]");
      gsap.to(q("[data-route-dot]"), {
        motionPath: { path: routePath ?? "", align: routePath ?? undefined, alignOrigin: [0.5, 0.5] },
        duration: 9,
        ease: "none",
        repeat: -1,
        delay: 1.8,
      });

      // Camera + ship + HUD follow scroll through the tall hero.
      const lerp = gsap.utils.interpolate;
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        onUpdate(self) {
          const p = self.progress;
          motion.current.scroll = p;
          const hud = hudRef.current;
          if (!hud) return;
          const set = (key: string, value: string) => {
            const node = hud.querySelector(`[data-v="${key}"]`);
            if (node) node.textContent = value;
          };
          set("lat", `${lerp(VOYAGE.lat[0], VOYAGE.lat[1], p).toFixed(2)}° N`);
          set("lon", `${lerp(VOYAGE.lon[0], VOYAGE.lon[1], p).toFixed(2)}° E`);
          set("kn", `${lerp(VOYAGE.knots[0], VOYAGE.knots[1], p).toFixed(1)} KN`);
          set("hdg", `${Math.round(lerp(VOYAGE.hdg[0], VOYAGE.hdg[1], p))}°`);
        },
      });

      // Copy clears quickly so it never sits half-faded over the ship.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "24% top",
            scrub: 0.6,
          },
        })
        .to(contentRef.current, { yPercent: -16, autoAlpha: 0, ease: "power1.in" }, 0)
        .to(q("[data-scroll-cue]"), { autoAlpha: 0, ease: "none", duration: 0.4 }, 0);
      gsap.to(q("[data-route-svg]"), {
        yPercent: 18,
        ease: "none",
        scrollTrigger: { trigger: sectionRef.current, start: "top top", end: "bottom bottom", scrub: true },
      });
    },
    { scope: sectionRef },
  );

  // Ship sails in once the model is on screen.
  useGSAP(
    () => {
      if (!ready || prefersReducedMotion()) return;
      gsap.to(motion.current, { intro: 1, duration: 6, ease: "freight" });
    },
    { dependencies: [ready] },
  );

  // Gentle pointer parallax on capable desktops.
  useEffect(() => {
    if (tier !== "high" || prefersReducedMotion()) return;
    const toX = gsap.quickTo(motion.current, "pointerX", { duration: 1.2, ease: "settle" });
    const toY = gsap.quickTo(motion.current, "pointerY", { duration: 1.2, ease: "settle" });
    const onMove = (e: PointerEvent) => {
      toX((e.clientX / window.innerWidth) * 2 - 1);
      toY((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [tier]);

  return (
    <section
      id="top"
      ref={sectionRef}
      data-scene={ready ? "ready" : "loading"}
      className="relative motion-safe:h-[190svh]"
    >
      <div className="min-h-svh overflow-hidden motion-safe:sticky motion-safe:top-0 motion-safe:h-svh">
        {/* Dusk poster: reads as a finished frame before WebGL arrives. */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, #060b14 0%, #121a2a 38%, #3a2a28 52%, #c2683a 56%, #1a1f2b 59%, #03101c 100%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-[48%] h-[18%] -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(194,104,58,0.55)_0%,transparent_70%)] blur-2xl"
        />
        {/* Soft hull silhouette under the live sky until WebGL mounts. */}
        <svg
          aria-hidden
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}
        >
          <path
            d="M980 500 C1080 500 1180 508 1260 520 L1240 545 C1120 528 1000 522 880 520 C720 516 560 520 420 540 L400 518 C560 492 740 488 980 500 Z"
            fill="#060b14"
            fillOpacity="0.85"
          />
          <path
            d="M860 470 L880 500 L1100 505 L1080 455 L1020 440 L980 455 Z"
            fill="#060b14"
            fillOpacity="0.7"
          />
        </svg>
        {/* Canvas is visible as soon as it mounts — sky first, ship arrives after. */}
        <div aria-hidden className="absolute inset-0">
          <HeroScene
            motion={motion}
            tier={tier}
            active={active}
            onReady={onReady}
            onError={onSceneError}
          />
        </div>

        {/* Legibility veil over water + sky. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/50"
        />

        {sceneError ? (
          <p className="mono pointer-events-none absolute bottom-16 left-5 text-steel md:left-10" role="status">
            Voyage poster ready · 3D unavailable
          </p>
        ) : null}

        <svg
          data-route-svg
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
        >
          <path d={ROUTE} fill="none" stroke="var(--signal)" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="2 8" vectorEffect="non-scaling-stroke" />
          <path data-route-line d={ROUTE} fill="none" stroke="var(--signal)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <circle data-route-dot r="5" fill="var(--signal)" />
        </svg>

        <div
          ref={contentRef}
          className="relative mx-auto flex h-full w-full max-w-[1500px] flex-col justify-end px-5 pb-14 pt-28 md:px-10 md:pb-20"
        >
          <p data-hero-eyebrow className="eyebrow mb-6">
            Global freight · Ocean · Air · Road
          </p>
          <h1 ref={titleRef} data-split className="display title-hero max-w-[16ch]">
            {hero.headline}
          </h1>

          <div className="mt-10 grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
            <p ref={supportRef} data-split className="lede text-paper/75">
              {hero.support}
            </p>
            <div data-hero-cta className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={hero.primaryCta.href}>{hero.primaryCta.label}</ButtonLink>
              <ButtonLink href={hero.secondaryCta.href} variant="outline">
                {hero.secondaryCta.label}
              </ButtonLink>
            </div>
          </div>
        </div>

        <dl
          ref={hudRef}
          data-hud
          aria-hidden
          className="mono pointer-events-none absolute top-28 right-5 hidden space-y-2 text-paper/70 md:right-10 md:block"
        >
          {[
            ["LAT", "lat", "51.95° N"],
            ["LON", "lon", "4.14° E"],
            ["SPD", "kn", "6.2 KN"],
            ["HDG", "hdg", "274°"],
          ].map(([label, key, initial]) => (
            <div key={key} className="flex justify-end gap-5">
              <dt className="text-steel">{label}</dt>
              <dd data-v={key} className="w-24 text-right tabular-nums">
                {initial}
              </dd>
            </div>
          ))}
        </dl>

        <p
          data-scroll-cue
          aria-hidden
          className="mono pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-steel md:block"
        >
          <span data-cue-text className="block">Scroll to set sail</span>
        </p>
      </div>
    </section>
  );
}
