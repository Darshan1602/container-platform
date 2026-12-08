"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/section-heading";
import { sections, testimonials } from "@/content/site";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";

const control =
  "inline-flex size-12 cursor-pointer items-center justify-center border border-line text-paper transition-colors duration-300 hover:border-signal hover:text-signal";

/** One quote at a time, changed by the visitor (no autoplay). */
export function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const t = testimonials[index];
  const count = testimonials.length;

  useGSAP(
    () => {
      const el = quoteRef.current;
      if (!el || prefersReducedMotion()) return;
      const split = SplitText.create(el.querySelector("p")!, { type: "lines,words", mask: "lines" });
      gsap.from(split.words, { yPercent: 110, duration: 0.9, ease: "settle", stagger: 0.025 });
      gsap.from(el.querySelector("figcaption"), { autoAlpha: 0, y: 12, duration: 0.6, delay: 0.35, ease: "settle" });
      return () => split.revert();
    },
    { scope: sectionRef, dependencies: [index] },
  );

  const go = (d: number) => setIndex((i) => (i + d + count) % count);

  return (
    <section ref={sectionRef} aria-labelledby="testimonials-title" className="relative border-t border-line bg-ink">
      <div className="mx-auto grid w-full max-w-[1500px] gap-12 px-5 py-24 md:px-10 md:py-32 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col">
          <SectionHeading id="testimonials-title" {...sections.testimonials} />
          <div className="mt-10 flex items-center gap-3 lg:mt-auto">
            <button type="button" className={control} onClick={() => go(-1)} aria-label="Previous testimonial">
              <ArrowLeft className="size-5" aria-hidden />
            </button>
            <button type="button" className={control} onClick={() => go(1)} aria-label="Next testimonial">
              <ArrowRight className="size-5" aria-hidden />
            </button>
            <p className="mono ml-4 text-steel" aria-live="polite">
              <span className="text-paper">{String(index + 1).padStart(2, "0")}</span> / {String(count).padStart(2, "0")}
            </p>
          </div>
        </div>

        <figure ref={quoteRef} key={t.id} className="relative">
          <span aria-hidden className="display block text-[clamp(5rem,12vw,10rem)] leading-[0.6] text-signal">
            &ldquo;
          </span>
          <blockquote className="mt-4">
            <p className="statement text-paper">{t.quote}</p>
          </blockquote>
          <figcaption className="mt-10 flex flex-wrap items-baseline gap-x-6 gap-y-1">
            <cite className="display text-lg not-italic">{t.name}</cite>
            <span className="mono text-steel">
              {t.role} · {t.company}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
