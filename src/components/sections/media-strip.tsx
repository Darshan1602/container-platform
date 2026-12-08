"use client";

import { useRef } from "react";
import { RevealImage } from "@/components/reveal-image";
import { media } from "@/content/site";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/** Three licensed stills with staggered wipe reveals — atmosphere between 3D beats. */
export function MediaStrip() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-media-rule]", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.2,
        ease: "freight",
        scrollTrigger: { trigger: sectionRef.current, start: "top 80%", once: true },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} aria-label="Port and cargo photography" className="relative border-t border-line bg-ink">
      <span data-media-rule aria-hidden className="absolute inset-x-0 top-0 h-px bg-line" />
      <div className="mx-auto grid w-full max-w-[1500px] gap-px bg-line md:grid-cols-3">
        {media.map((shot) => (
          <RevealImage
            key={shot.id}
            src={shot.src}
            alt={shot.alt}
            credit={shot.credit}
            className="aspect-[4/5] bg-ink md:aspect-[3/4]"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ))}
      </div>
    </section>
  );
}
