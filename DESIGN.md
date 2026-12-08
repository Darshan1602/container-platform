# Meridian Line — Design

Industrial, cinematic freight brand. Deliberately different from the Lens & Light photography site: navy not black, expanded sans not condensed, mono data labels, sharp edges.

## Color
- Ink `#060B14` (page) · Deck `#0B1626` (raised surface) · Line `#1A2638` (hairlines, grid)
- Steel `#8A97A8` (secondary text) · Paper `#F4F6F8` (primary text)
- Signal `#FF5A1F` (accent: CTAs, route lines, active states only)
- No gradients except ink fades over imagery. No glass, no soft shadows.

## Type
- Display: Archivo, weight 800, `font-stretch: 125%`, uppercase (`.display`)
- Body: Manrope · Data labels: JetBrains Mono (`.mono`, `.eyebrow`)
- Scale (globals.css): `.title-hero`, `.title-section`, `.title-sub`, `.lede`, `.copy`. Never ad-hoc sizes on headings.

## Shape & layout
- Sharp corners everywhere (buttons, images, panels). Hairline 1px borders in Line.
- Blueprint grid (`.grid-lines`, 96px) behind dark sections.
- Max width 1500px, gutters 20px mobile / 40px desktop. Touch targets ≥ 44px.

## Motion
- GSAP only (registered once in `src/lib/gsap.ts`). Eases: `freight` (in-out, heavy), `settle` (out), `tow` (out, gentle). No bounce.
- Lenis smooth scroll driven by GSAP's ticker; resets to top on route change.
- Headings reveal with `useSplitReveal` (masked words, waits for fonts, autoSplit, reverts on unmount).
- Reduced motion: every section renders in its final readable state; no scrub, no pin.

## Signature
- One continuous orange voyage line threads the page (Phase 2+), with a mono HUD showing lat/lon and speed as you scroll.
