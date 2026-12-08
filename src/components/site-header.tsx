"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { brand, hero, nav } from "@/content/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  // Hide on scroll down, reveal on scroll up; orange bar tracks page progress.
  useGSAP(() => {
    const header = headerRef.current;
    const bar = barRef.current;
    if (!header || !bar) return;
    const setBar = gsap.quickSetter(bar, "scaleX");
    let hidden = false;
    const show = (hide: boolean) => {
      if (hide === hidden) return;
      hidden = hide;
      gsap.to(header, { yPercent: hide ? -100 : 0, duration: 0.5, ease: "settle", overwrite: true });
    };

    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate(self) {
        setBar(self.progress);
        show(self.direction === 1 && self.scroll() > 240 && !openRef.current);
      },
    });

    // Active nav item follows the section crossing the middle of the viewport.
    nav.forEach((item) => {
      const el = document.querySelector(item.href);
      if (!el) return;
      ScrollTrigger.create({
        trigger: el,
        start: "top 50%",
        end: "bottom 50%",
        refreshPriority: -1, // after the services pin adds its spacer
        onToggle: (self) => {
          if (self.isActive) setCurrent(item.href);
          else setCurrent((c) => (c === item.href ? null : c));
        },
      });
    });

    // Keyboard users tabbing into a hidden header must see where focus went.
    const onFocus = () => show(false);
    header.addEventListener("focusin", onFocus);
    return () => header.removeEventListener("focusin", onFocus);
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
    <span
      ref={barRef}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left scale-x-0 bg-signal"
    />
    <header ref={headerRef} className="fixed inset-x-0 top-0 z-50">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/90 to-transparent" />
      <div className="relative mx-auto flex h-20 w-full max-w-[1500px] items-center justify-between px-5 md:px-10">
        <a
          href="#top"
          className="flex min-h-12 items-center gap-3"
          aria-label={`${brand.name} — back to top`}
        >
          <span aria-hidden className="block size-3 bg-signal" />
          <span className="display text-lg tracking-[-0.01em]">{brand.short}</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-5 xl:gap-8 lg:flex">
          {nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={current === item.href ? "true" : undefined}
              className="mono relative flex min-h-12 items-center text-paper/70 transition-colors duration-300 hover:text-signal aria-[current]:text-paper"
            >
              {item.label}
              <span
                aria-hidden
                className={`absolute inset-x-0 bottom-2 h-px origin-left bg-signal transition-transform duration-500 ${current === item.href ? "scale-x-100" : "scale-x-0"}`}
              />
            </a>
          ))}
          <ButtonLink href={hero.secondaryCta.href}>Get a quote</ButtonLink>
        </nav>

        <button
          type="button"
          className="inline-flex size-12 items-center justify-center border border-paper/25 lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open ? (
        <div
          id="mobile-menu"
          data-lenis-prevent
          className="relative mx-5 max-h-[calc(100svh-6rem)] overflow-y-auto border border-line bg-ink p-5 lg:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="display flex min-h-14 items-center border-b border-line text-2xl"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <ButtonLink
            href={hero.secondaryCta.href}
            className="mt-5 w-full"
            onClick={() => setOpen(false)}
          >
            Get a quote
          </ButtonLink>
        </div>
      ) : null}
    </header>
    </>
  );
}
