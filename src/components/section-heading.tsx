"use client";

import { useSplitReveal } from "@/hooks/use-split-reveal";
import { cn } from "@/lib/cn";

type Props = {
  eyebrow: string;
  title: string;
  lede?: string;
  id?: string;
  className?: string;
};

/** Eyebrow + masked scroll-revealed title + optional lede. One per section. */
export function SectionHeading({ eyebrow, title, lede, id, className }: Props) {
  const titleRef = useSplitReveal<HTMLHeadingElement>({ scroll: true, stagger: 0.07 });

  return (
    <div className={cn("max-w-3xl", className)}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} ref={titleRef} data-split className="display title-section mt-5">
        {title}
      </h2>
      {lede ? <p className="lede mt-6">{lede}</p> : null}
    </div>
  );
}
