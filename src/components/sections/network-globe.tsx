"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/section-heading";
import type { GlobeMotion } from "@/components/three/globe-scene";
import { ports, sections, voyage, type PortId } from "@/content/site";
import { getDeviceTier, type DeviceTier } from "@/lib/device-tier";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

const GlobeScene = dynamic(() => import("@/components/three/globe-scene"), { ssr: false });

const portById = Object.fromEntries(ports.map((p) => [p.id, p])) as Record<PortId, (typeof ports)[number]>;

/** Great-circle distance in nautical miles. Real sea routes are longer. */
function nauticalMiles(a: PortId, b: PortId) {
  const r = Math.PI / 180;
  const pa = portById[a];
  const pb = portById[b];
  const dLat = (pb.lat - pa.lat) * r;
  const dLon = (pb.lon - pa.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(pa.lat * r) * Math.cos(pb.lat * r) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * 3440.065 * Math.asin(Math.sqrt(h)));
}

const legs = voyage.slice(0, -1).map((id, i) => ({
  from: portById[id],
  to: portById[voyage[i + 1]],
  nm: nauticalMiles(id, voyage[i + 1]),
}));

export function NetworkGlobe() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const motion = useRef<GlobeMotion>({ progress: 0 });
  const [tier, setTier] = useState<DeviceTier | null>(null);
  const [active, setActive] = useState(false);
  const [leg, setLeg] = useState(0);
  const legRef = useRef(0);

  useEffect(() => setTier(getDeviceTier()), []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        motion.current.progress = 1;
        setLeg(legs.length - 1);
        return;
      }
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        onUpdate(self) {
          motion.current.progress = self.progress;
          const i = Math.min(legs.length - 1, Math.floor(self.progress * legs.length));
          if (i !== legRef.current) {
            legRef.current = i;
            setLeg(i);
          }
        },
      });

      gsap.from("[data-globe-wrap]", {
        scale: 0.82,
        autoAlpha: 0,
        duration: 1.6,
        ease: "settle",
        scrollTrigger: { trigger: sectionRef.current, start: "top 75%", once: true },
      });
    },
    { scope: sectionRef },
  );

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-leg-readout] > *",
        { y: 14, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.6, ease: "settle", stagger: 0.05, overwrite: true },
      );
    },
    { scope: sectionRef, dependencies: [leg] },
  );

  const current = legs[leg];

  return (
    <section
      id="network"
      ref={sectionRef}
      aria-labelledby="network-title"
      className="relative border-t border-line bg-ink motion-safe:h-[220svh] lg:motion-safe:h-[300svh]"
    >
      <div
        ref={stageRef}
        className="top-0 motion-safe:sticky motion-safe:h-svh motion-safe:overflow-hidden"
      >
        {/* Column on mobile so the globe gets leftover height; side-by-side on lg. */}
        <div className="mx-auto flex h-full min-h-0 w-full max-w-[1500px] flex-col gap-4 px-5 pt-[max(5.5rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] md:px-10 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-8 lg:pt-20 lg:pb-10">
          <div className="relative z-10 shrink-0">
            <SectionHeading id="network-title" {...sections.network} />

            <div
              data-leg-readout
              className="mono mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 lg:mt-10 lg:gap-x-6 lg:gap-y-2"
              aria-live="polite"
            >
              <span className="text-steel">Leg</span>
              <span className="text-paper">
                {String(leg + 1).padStart(2, "0")} / {String(legs.length).padStart(2, "0")}
              </span>
              <span className="text-steel">Route</span>
              <span className="text-signal">
                {current.from.name} → {current.to.name}
              </span>
              <span className="text-steel">Distance</span>
              <span className="text-paper">
                ≈ {current.nm.toLocaleString("en-US")} NM great-circle
              </span>
            </div>

            <ol
              className="mt-5 hidden flex-wrap gap-x-5 gap-y-2 lg:mt-8 lg:flex"
              aria-label="Voyage stops"
            >
              {voyage.map((id, i) => (
                <li
                  key={id}
                  className={cn(
                    "mono transition-colors duration-500",
                    i <= leg + 1 ? "text-paper" : "text-steel/50",
                    (i === leg || i === leg + 1) && "text-signal",
                  )}
                >
                  {portById[id].name}
                </li>
              ))}
            </ol>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center lg:flex-none">
            <div
              data-globe-wrap
              aria-hidden
              className="relative aspect-square h-full max-h-[min(52svh,100%)] w-auto max-w-full lg:h-auto lg:max-h-none lg:w-full lg:max-w-[min(100%,82svh)]"
            >
              {tier ? <GlobeScene motion={motion} tier={tier} active={active} /> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
