"use client";

import { useRef, type RefObject } from "react";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";

type Options = {
  /** Seconds before the reveal starts. */
  delay?: number;
  /** Seconds between each word. */
  stagger?: number;
  /** Reveal characters instead of words (short headings only). */
  chars?: boolean;
  /** Wait until the element scrolls into view instead of playing on load. */
  scroll?: boolean;
};

/**
 * Masked word/character reveal. Waits for fonts so line breaks are final,
 * re-splits on resize (autoSplit), reverts on unmount, and leaves the text
 * fully readable under prefers-reduced-motion.
 *
 * The element needs `data-split`. CSS keeps it briefly hidden until `data-ready`,
 * and a hard timeout always reveals it so a hung font or SplitText never blanks
 * the page.
 */
export function useSplitReveal<T extends HTMLElement>({
  delay = 0,
  stagger = 0.06,
  chars = false,
  scroll = false,
}: Options = {}): RefObject<T | null> {
  const ref = useRef<T>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const reveal = () => {
        el.dataset.ready = "true";
      };

      if (prefersReducedMotion()) {
        reveal();
        return;
      }

      let split: SplitText | undefined;
      let cancelled = false;

      // Never leave the page blank if fonts.ready or SplitText hang.
      const safety = window.setTimeout(reveal, 900);

      Promise.race([
        document.fonts.ready,
        new Promise<void>((r) => setTimeout(r, 700)),
      ]).then(() => {
        if (cancelled) return;
        // CSS fallback already showed it: keep it readable, skip the replay.
        if (el.dataset.ready === "true" || Number(getComputedStyle(el).opacity) > 0.5) {
          reveal();
          return;
        }
        try {
          split = SplitText.create(el, {
            type: chars ? "lines,chars" : "lines,words",
            mask: "lines",
            autoSplit: true,
            onSplit(self) {
              reveal();
              window.clearTimeout(safety);
              return gsap.from(chars ? self.chars : self.words, {
                yPercent: 115,
                duration: 1.1,
                ease: "settle",
                stagger,
                delay,
                scrollTrigger: scroll
                  ? { trigger: el, start: "top 85%", once: true }
                  : undefined,
              });
            },
          });
        } catch {
          reveal();
          window.clearTimeout(safety);
        }
      });

      return () => {
        cancelled = true;
        window.clearTimeout(safety);
        split?.revert();
      };
    },
    { scope: ref },
  );

  return ref;
}
