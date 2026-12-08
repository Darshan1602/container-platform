"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/section-heading";
import type { CargoMotion } from "@/components/three/containers-scene";
import { cargoTypes, sections } from "@/content/site";
import { getDeviceTier, type DeviceTier } from "@/lib/device-tier";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

const ContainersScene = dynamic(() => import("@/components/three/containers-scene"), {
  ssr: false,
});

/**
 * Sticky cargo bay: scattered ISO boxes assemble into a terminal stack as you scroll.
 * Featured type updates with progress. Reduced motion shows the finished bay.
 */
export function CargoBay() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const motion = useRef<CargoMotion>({ progress: 0, focus: 0 });
  const [tier, setTier] = useState<DeviceTier | null>(null);
  const [active, setActive] = useState(false);
  const [focus, setFocus] = useState(0);
  const focusRef = useRef(0);

  useEffect(() => setTier(getDeviceTier()), []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), {
      rootMargin: "200px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        motion.current.progress = 1;
        motion.current.focus = cargoTypes.length - 1;
        setFocus(cargoTypes.length - 1);
        return;
      }

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        onUpdate(self) {
          motion.current.progress = self.progress;
          const i = Math.min(
            cargoTypes.length - 1,
            Math.floor(self.progress * cargoTypes.length),
          );
          motion.current.focus = i;
          if (i !== focusRef.current) {
            focusRef.current = i;
            setFocus(i);
          }
        },
      });
    },
    { scope: sectionRef },
  );

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-cargo-readout] > *",
        { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.55, ease: "settle", stagger: 0.05, overwrite: true },
      );
    },
    { scope: sectionRef, dependencies: [focus] },
  );

  const featured = cargoTypes[focus];

  return (
    <section
      id="cargo"
      ref={sectionRef}
      aria-labelledby="cargo-title"
      className="relative border-t border-line bg-ink motion-safe:h-[280svh]"
    >
      <div
        ref={stageRef}
        className="top-0 motion-safe:sticky motion-safe:h-svh motion-safe:overflow-hidden"
      >
        <div className="mx-auto flex h-full min-h-0 w-full max-w-[1500px] flex-col gap-4 px-5 pt-[max(5.5rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] md:px-10 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-8 lg:pt-20 lg:pb-10">
          <div className="relative z-10 shrink-0">
            <SectionHeading id="cargo-title" {...sections.cargo} />

            <div
              data-cargo-readout
              className="mt-5 border border-line bg-deck/80 p-5 lg:mt-10 lg:p-6"
              aria-live="polite"
            >
              <p className="mono text-signal">{featured.code}</p>
              <h3 className="display title-sub mt-3">{featured.label}</h3>
              <p className="copy mt-3 max-w-sm">{featured.blurb}</p>
            </div>

            <ol className="mt-5 flex flex-wrap gap-2 lg:mt-8" aria-label="Container types">
              {cargoTypes.map((t, i) => (
                <li key={t.id}>
                  <span
                    className={cn(
                      "mono inline-flex min-h-11 items-center border px-3 transition-colors duration-500",
                      i === focus
                        ? "border-signal text-signal"
                        : "border-line text-steel",
                    )}
                  >
                    {t.label}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center lg:flex-none">
            <div
              aria-hidden
              className="relative aspect-square h-full max-h-[min(48svh,100%)] w-auto max-w-full lg:h-auto lg:max-h-none lg:w-full lg:max-w-[min(100%,78svh)]"
            >
              <div aria-hidden className="grid-lines pointer-events-none absolute inset-0 opacity-30" />
              {tier ? (
                <ContainersScene motion={motion} tier={tier} active={active} />
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
