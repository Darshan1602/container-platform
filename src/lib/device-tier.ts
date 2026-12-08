export type DeviceTier = "high" | "low";

/**
 * Coarse GPU budget. "low" = phones, small screens, or weak hardware: lighter
 * model, smaller reflection buffers, DPR 1, no pointer parallax.
 */
export function getDeviceTier(): DeviceTier {
  if (typeof window === "undefined") return "high";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = window.matchMedia("(max-width: 767px)").matches;
  const weak =
    (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
  return small || weak ? "low" : "high";
}
