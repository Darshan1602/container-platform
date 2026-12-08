"use client";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";
import { Observer } from "gsap/Observer";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

let registered = false;

/** Register every plugin exactly once (safe to call from any client module). */
export function registerGsap() {
  if (registered || typeof window === "undefined") return;
  registered = true;

  gsap.registerPlugin(
    useGSAP,
    ScrollTrigger,
    SplitText,
    MotionPathPlugin,
    Flip,
    CustomEase,
    Observer,
    DrawSVGPlugin,
  );

  // Freight easing family: heavy start, long settle. No bounce.
  CustomEase.create("freight", "M0,0 C0.7,0 0.15,1 1,1");
  CustomEase.create("settle", "M0,0 C0.16,1 0.3,1 1,1");
  CustomEase.create("tow", "M0,0 C0.4,0 0.2,1 1,1");

  ScrollTrigger.config({ ignoreMobileResize: true });
}

registerGsap();

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export {
  gsap,
  useGSAP,
  ScrollTrigger,
  SplitText,
  MotionPathPlugin,
  Flip,
  CustomEase,
  Observer,
  DrawSVGPlugin,
};
