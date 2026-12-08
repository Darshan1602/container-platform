"use client";

import { useRef, useState } from "react";
import { SectionHeading } from "@/components/section-heading";
import { journey, sections } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

const STICKY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/**
 * Desktop: a sticky stage. Scrolling fills the rail, a container rides along it,
 * and the active handover swaps in below. Mobile / reduced motion: a vertical
 * timeline whose rail draws as you read.
 */
export function ProcessJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = gsap.utils.selector(sectionRef);

      mm.add(STICKY, () => {
        const rail = q("[data-rail-fill]")[0];
        const box = q("[data-rail-box]")[0];
        ScrollTrigger.create({
          trigger: q("[data-sticky-wrap]")[0],
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
          onUpdate(self) {
            const p = self.progress;
            gsap.set(rail, { scaleX: p });
            gsap.set(box, { left: `${p * 100}%` });
            const i = Math.min(journey.length - 1, Math.floor(p * journey.length));
            if (i !== activeRef.current) {
              activeRef.current = i;
              setActive(i);
            }
          },
        });
      });

      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.from(q("[data-vrail]"), {
          scaleY: 0,
          transformOrigin: "top center",
          ease: "none",
          scrollTrigger: { trigger: q("[data-vlist]")[0], start: "top 70%", end: "bottom 60%", scrub: true },
        });
        q("[data-vstep]").forEach((step) =>
          gsap.from(step, {
            x: 24,
            autoAlpha: 0,
            duration: 0.9,
            ease: "settle",
            scrollTrigger: { trigger: step, start: "top 85%", once: true },
          }),
        );
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  // Active step copy slides in each time the handover changes.
  useGSAP(
    () => {
      gsap.fromTo(
        "[data-step-detail] > *",
        { yPercent: 40, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: "settle", stagger: 0.06, overwrite: true },
      );
    },
    { scope: sectionRef, dependencies: [active] },
  );

  const step = journey[active];

  return (
    <section id="process" ref={sectionRef} aria-labelledby="process-title" className="relative border-t border-line bg-ink">
      {/* Desktop sticky stage */}
      <div data-sticky-wrap className="relative hidden h-[320svh] lg:motion-safe:block">
        <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
          <div aria-hidden className="grid-lines pointer-events-none absolute inset-0 opacity-25" />
          <div className="relative mx-auto flex h-full w-full max-w-[1500px] flex-col px-10 pt-28 pb-14">
            <div className="grid grid-cols-[minmax(0,6fr)_minmax(0,5fr)] items-end gap-12">
              <SectionHeading id="process-title" {...sections.process} />
              <div data-step-detail className="overflow-hidden border-l border-line pl-10" aria-live="polite">
                <span className="stat-number block text-signal">{String(active + 1).padStart(2, "0")}</span>
                <h3 className="display title-sub mt-6">{step.title}</h3>
                <p className="lede mt-3">{step.text}</p>
              </div>
            </div>

            <div className="relative mt-auto">
              <div className="relative h-px bg-line">
                <span data-rail-fill className="absolute inset-0 origin-left scale-x-0 bg-signal" />
                <span
                  data-rail-box
                  aria-hidden
                  className="absolute top-1/2 left-0 block h-5 w-9 -translate-x-1/2 -translate-y-1/2 border border-ink bg-signal"
                />
              </div>
              <ol className="mt-6 grid grid-cols-6">
                {journey.map((j, i) => (
                  <li key={j.id} aria-current={i === active ? "step" : undefined}>
                    <span
                      className={cn(
                        "mono block transition-colors duration-500",
                        i <= active ? "text-signal" : "text-steel",
                      )}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={cn(
                        "mt-2 block font-sans text-sm transition-colors duration-500",
                        i === active ? "text-paper" : "text-steel/70",
                      )}
                    >
                      {j.title}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

          </div>
        </div>
      </div>

      {/* Mobile + reduced motion timeline */}
      <div className="mx-auto w-full max-w-[1500px] px-5 py-24 md:px-10 lg:motion-safe:hidden">
        <SectionHeading {...sections.process} />
        <ol data-vlist className="relative mt-14 pl-10">
          <span aria-hidden className="absolute top-2 bottom-2 left-[7px] w-px bg-line" />
          <span data-vrail aria-hidden className="absolute top-2 bottom-2 left-[7px] w-px bg-signal" />
          {journey.map((j, i) => (
            <li key={j.id} data-vstep className="relative pb-12 last:pb-0">
              <span aria-hidden className="absolute top-1.5 -left-10 block size-[15px] border border-signal bg-ink" />
              <span className="mono text-signal">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="display title-sub mt-2">{j.title}</h3>
              <p className="copy mt-2 max-w-md">{j.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
