"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

type Props = {
  src: string;
  alt: string;
  credit?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

/**
 * Photo with a left-to-right clip reveal + gentle scale settle.
 * Sharp corners. Reduced motion shows the final crop immediately.
 */
export function RevealImage({
  src,
  alt,
  credit,
  className,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
}: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      gsap
        .timeline({
          scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
        })
        .fromTo(
          root.current,
          { clipPath: "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0)", duration: 1.15, ease: "freight" },
          0,
        )
        .fromTo(q("img"), { scale: 1.12 }, { scale: 1, duration: 1.45, ease: "settle" }, 0)
        .fromTo(
          q("[data-credit]"),
          { autoAlpha: 0, y: 8 },
          { autoAlpha: 1, y: 0, duration: 0.55, ease: "settle" },
          0.65,
        );
    },
    { scope: root },
  );

  return (
    <figure ref={root} className={cn("relative overflow-hidden bg-deck", className)}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      {credit ? (
        <figcaption
          data-credit
          className="mono absolute bottom-3 left-3 bg-ink/70 px-2 py-1 text-paper/70"
        >
          {credit}
        </figcaption>
      ) : null}
    </figure>
  );
}
