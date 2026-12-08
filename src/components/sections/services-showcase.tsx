"use client";

import { useRef } from "react";
import { Boxes, FileCheck2, Plane, Ship, Truck, Warehouse, type LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { sections, services } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const icons: Record<(typeof services)[number]["id"], LucideIcon> = {
  "ocean-freight": Ship,
  "air-freight": Plane,
  "road-transportation": Truck,
  warehousing: Warehouse,
  "customs-clearance": FileCheck2,
  "supply-chain-management": Boxes,
};

const HORIZONTAL = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/**
 * Desktop: the section pins and the six panels travel sideways with scroll.
 * Mobile / reduced motion: the same panels as a plain grid.
 */
export function ServicesShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(sectionRef);

      mm.add(HORIZONTAL, () => {
        const track = trackRef.current!;
        const distance = () => track.scrollWidth - window.innerWidth;

        const travel = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            pin: true,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate(self) {
              gsap.set(barRef.current, { scaleX: self.progress });
              const n = Math.min(services.length, Math.floor(self.progress * services.length) + 1);
              if (countRef.current) countRef.current.textContent = String(n).padStart(2, "0");
            },
          },
        });

        // Inside the moving track, each panel's content arrives a beat after its frame.
        q("[data-panel]").forEach((panel) => {
          const parts = panel.querySelectorAll("[data-panel-part]");
          gsap.from(parts, {
            x: 80,
            autoAlpha: 0,
            stagger: 0.06,
            ease: "settle",
            scrollTrigger: {
              trigger: panel,
              containerAnimation: travel,
              start: "left 92%",
              end: "left 55%",
              scrub: true,
            },
          });
        });
      });

      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        ScrollTrigger.batch(q("[data-panel]"), {
          start: "top 88%",
          once: true,
          onEnter: (els) =>
            gsap.from(els, { y: 48, autoAlpha: 0, duration: 1, ease: "settle", stagger: 0.08 }),
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-labelledby="services-title"
      className="relative overflow-hidden bg-ink lg:motion-safe:h-svh"
    >
      <div className="mx-auto flex h-full w-full max-w-[1500px] flex-col px-5 pt-24 pb-20 md:px-10 lg:motion-safe:pt-24 lg:motion-safe:pb-8">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading id="services-title" {...sections.services} />
          <div className="mono hidden items-center gap-4 text-steel lg:motion-safe:flex" aria-hidden>
            <span ref={countRef} className="text-paper">01</span>
            <span className="relative block h-px w-40 bg-line">
              <span ref={barRef} className="absolute inset-0 origin-left scale-x-0 bg-signal" />
            </span>
            <span>{String(services.length).padStart(2, "0")}</span>
          </div>
        </div>

        <ol
          ref={trackRef}
          className="mt-14 grid gap-px border border-line bg-line md:grid-cols-2 lg:grid-cols-3 lg:motion-safe:mt-auto lg:motion-safe:flex lg:motion-safe:w-max lg:motion-safe:border-0 lg:motion-safe:bg-transparent lg:motion-safe:pr-[24vw]"
        >
          {services.map((s, i) => {
            const Icon = icons[s.id];
            return (
              <li
                key={s.id}
                data-panel
                className="group relative flex min-h-[22rem] flex-col bg-ink p-7 md:p-9 lg:motion-safe:h-[min(31rem,54svh)] lg:motion-safe:w-[min(34rem,36vw)] lg:motion-safe:border-l lg:motion-safe:border-line"
              >
                <div aria-hidden className="grid-lines pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-40" />
                <span
                  aria-hidden
                  className="display pointer-events-none absolute top-16 left-5 text-[clamp(6rem,11vw,10rem)] text-transparent transition-[-webkit-text-stroke-color] duration-700 [-webkit-text-stroke:1px_var(--line)] group-hover:[-webkit-text-stroke-color:var(--signal)] md:left-7"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div data-panel-part className="relative flex items-start justify-between">
                  <span className="mono text-signal">{String(i + 1).padStart(2, "0")}</span>
                  <Icon aria-hidden strokeWidth={1.25} className="size-12 text-paper/80 transition-colors duration-500 group-hover:text-signal" />
                </div>
                <h3 data-panel-part className="display title-sub relative mt-auto pt-16">
                  {s.title}
                </h3>
                <p data-panel-part className="copy relative mt-4 max-w-sm">
                  {s.blurb}
                </p>
                <ul data-panel-part className="relative mt-6 flex flex-wrap gap-2" aria-label={`${s.title} options`}>
                  {s.specs.map((spec) => (
                    <li key={spec} className="mono border border-line px-2.5 py-1.5 text-paper/70">
                      {spec}
                    </li>
                  ))}
                </ul>
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-signal transition-transform duration-700 ease-out group-hover:scale-x-100"
                />
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
