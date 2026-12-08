"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

type Props = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

/**
 * Photo with a left-to-right clip reveal. No scale (keeps the crop sharp).
 * Reduced motion shows the final crop immediately.
 */
export function RevealImage({
  src,
  alt,
  className,
  sizes = "(max-width: 768px) 100vw, 33vw",
  priority = false,
}: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;
      gsap.fromTo(
        root.current,
        { clipPath: "inset(0 100% 0 0)" },
        {
          clipPath: "inset(0 0% 0 0)",
          duration: 1.15,
          ease: "freight",
          scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <figure ref={root} className={cn("relative overflow-hidden bg-deck", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        quality={90}
        priority={priority}
        className="object-cover"
      />
    </figure>
  );
}
