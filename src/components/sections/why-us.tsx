"use client";

import { useRef } from "react";
import { Gauge, Globe2, Radar, ShieldCheck, Timer, Users, type LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { sections, whyUs } from "@/content/site";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";

const icons: Record<(typeof whyUs)[number]["id"], LucideIcon> = {
  network: Globe2,
  tracking: Radar,
  secure: ShieldCheck,
  fast: Timer,
  team: Users,
  reliable: Gauge,
};

const corner = "absolute size-4 border-signal opacity-0 transition-all duration-500 group-hover:opacity-100";

export function WhyUs() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(sectionRef);
      ScrollTrigger.batch(q("[data-cell]"), {
        start: "top 86%",
        once: true,
        onEnter: (cells) => {
          gsap.from(cells, { y: 40, autoAlpha: 0, duration: 1, ease: "settle", stagger: 0.08 });
          cells.forEach((cell, i) =>
            gsap.from(cell.querySelectorAll("svg *"), {
              drawSVG: "0%",
              duration: 1.4,
              ease: "tow",
              delay: 0.2 + i * 0.08,
            }),
          );
        },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section id="why" ref={sectionRef} aria-labelledby="why-title" className="relative border-t border-line bg-ink">
      <div className="mx-auto w-full max-w-[1500px] px-5 py-24 md:px-10 md:py-32">
        <SectionHeading id="why-title" {...sections.whyUs} />
        <ul className="mt-14 grid gap-px border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
          {whyUs.map((item, i) => {
            const Icon = icons[item.id];
            return (
              <li key={item.id} data-cell className="group relative bg-ink p-7 transition-colors duration-500 hover:bg-deck md:p-9">
                <span aria-hidden className={`${corner} top-3 left-3 border-t border-l`} />
                <span aria-hidden className={`${corner} right-3 bottom-3 border-r border-b`} />
                <div className="flex items-start justify-between">
                  <Icon aria-hidden strokeWidth={1.25} className="size-10 text-signal" />
                  <span className="mono text-steel/60">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="display title-sub mt-14">{item.title}</h3>
                <p className="copy mt-3 max-w-xs">{item.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
