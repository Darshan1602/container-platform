"use client";

import { useRef } from "react";
import { ButtonLink } from "@/components/ui/button-link";
import { contact, hero, sections } from "@/content/site";
import { useSplitReveal } from "@/hooks/use-split-reveal";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

const ROUTE = "M-40,320 C220,300 300,120 560,150 S900,330 1120,210 S1380,60 1640,90";

export function CtaBand() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useSplitReveal<HTMLHeadingElement>({ scroll: true, stagger: 0.06 });

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(sectionRef);
      const path = sectionRef.current?.querySelector<SVGPathElement>("[data-cta-route]");
      if (!path) return;

      // Route draws and a container rides it, both tied to scroll position.
      const tl = gsap.timeline({
        scrollTrigger: { trigger: sectionRef.current, start: "top 85%", end: "bottom 40%", scrub: 1 },
      });
      tl.from(path, { drawSVG: "0%", ease: "none" }, 0).to(
        q("[data-cta-box]"),
        { motionPath: { path, align: path, alignOrigin: [0.5, 0.5], autoRotate: true }, ease: "none" },
        0,
      );

      gsap.from(q("[data-cta-actions] > *"), {
        y: 20,
        autoAlpha: 0,
        duration: 0.8,
        ease: "settle",
        stagger: 0.08,
        scrollTrigger: { trigger: q("[data-cta-actions]")[0], start: "top 90%", once: true },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section id="contact" ref={sectionRef} aria-labelledby="cta-title" className="relative overflow-hidden border-t border-line bg-ink">
      <div aria-hidden className="grid-lines pointer-events-none absolute inset-0 opacity-30" />
      <svg
        aria-hidden
        viewBox="0 0 1600 400"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-x-0 top-1/2 h-[60%] w-full -translate-y-1/2"
      >
        <path d={ROUTE} fill="none" stroke="#1a2638" strokeWidth="2" strokeDasharray="2 10" />
        <path data-cta-route d={ROUTE} fill="none" stroke="#ff5a1f" strokeWidth="2" />
        <rect data-cta-box x="0" y="0" width="34" height="18" fill="#ff5a1f" stroke="#060b14" strokeWidth="2" />
      </svg>

      <div className="relative mx-auto w-full max-w-[1500px] px-5 py-28 md:px-10 md:py-40">
        <p className="eyebrow">{sections.cta.eyebrow}</p>
        <h2 id="cta-title" ref={titleRef} data-split className="display title-hero mt-6 max-w-[12ch]">
          {sections.cta.title}
        </h2>
        <p className="lede mt-8">{sections.cta.lede}</p>
        <div data-cta-actions className="mt-12 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <ButtonLink href={hero.secondaryCta.href}>Request a quote</ButtonLink>
          <ButtonLink href={`tel:${contact.phone.replace(/\s/g, "")}`} variant="outline">
            Call {contact.phone}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
