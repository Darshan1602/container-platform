"use client";

import { useRef } from "react";
import { RevealImage } from "@/components/reveal-image";
import { aboutImage, sections, stats } from "@/content/site";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";

export function AboutStats() {
  const sectionRef = useRef<HTMLElement>(null);
  const statementRef = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(sectionRef);
      let split: SplitText | undefined;
      let cancelled = false;

      document.fonts.ready.then(() => {
        if (cancelled || !statementRef.current) return;
        split = SplitText.create(statementRef.current, {
          type: "words",
          autoSplit: true,
          onSplit(self) {
            return gsap.fromTo(
              self.words,
              { opacity: 0.14 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.05,
                scrollTrigger: {
                  trigger: statementRef.current,
                  start: "top 78%",
                  end: "bottom 42%",
                  scrub: true,
                },
              },
            );
          },
        });
      });

      q("[data-count]").forEach((node) => {
        const target = Number(node.dataset.count);
        const counter = { v: 0 };
        gsap.to(counter, {
          v: target,
          duration: 2.2,
          ease: "settle",
          scrollTrigger: { trigger: node, start: "top 88%", once: true },
          onStart: () => (node.textContent = "0"),
          onUpdate: () => (node.textContent = String(Math.round(counter.v))),
        });
      });

      gsap.from(q("[data-stat-rule]"), {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.3,
        ease: "freight",
        stagger: 0.1,
        scrollTrigger: { trigger: q("[data-stats]")[0], start: "top 85%", once: true },
      });

      return () => {
        cancelled = true;
        split?.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section id="about" ref={sectionRef} aria-label="About us" className="relative border-t border-line bg-ink">
      <div className="mx-auto grid w-full max-w-[1500px] gap-12 px-5 py-24 md:px-10 md:py-36 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end">
        <div>
          <p className="eyebrow">{sections.about.eyebrow}</p>
          <p ref={statementRef} className="statement mt-8 max-w-[30ch] text-paper md:max-w-[34ch]">
            {sections.about.statement}
          </p>
        </div>
        <RevealImage
          src={aboutImage.src}
          alt={aboutImage.alt}
          credit={aboutImage.credit}
          className="aspect-[4/3] w-full lg:aspect-[5/4]"
          sizes="(max-width: 1024px) 100vw, 42vw"
        />
      </div>

      <div className="mx-auto w-full max-w-[1500px] px-5 pb-24 md:px-10 md:pb-36">
        <dl data-stats className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.id} className="relative pt-6">
              <span data-stat-rule aria-hidden className="absolute inset-x-0 top-0 h-px bg-line" />
              <dt className="mono text-steel">{s.label}</dt>
              <dd className="stat-number mt-4">
                <span data-count={s.value}>{s.value}</span>
                <span className="text-signal">{s.suffix}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mono mt-10 text-steel/60">Figures shown are demo values.</p>
      </div>
    </section>
  );
}
