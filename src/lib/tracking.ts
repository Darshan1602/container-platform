import { z } from "zod";
import { demoShipments, type TrackingRecord, type TrackingStage } from "@/content/site";

export const trackingNumberSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^MRL-\d{6}$/, "Use the format MRL-000000 (MRL, a dash, then six digits).");

export const trackingStages: { id: TrackingStage; label: string }[] = [
  { id: "pickup", label: "Picked up" },
  { id: "transit", label: "In transit" },
  { id: "customs", label: "Customs" },
  { id: "delivered", label: "Delivered" },
];

/** Demo lookup. Swap for the tracking API when it exists; keep the same return shape. */
export async function lookupShipment(number: string): Promise<TrackingRecord | null> {
  await new Promise((r) => setTimeout(r, 650));
  return demoShipments.find((s) => s.number === number) ?? null;
}
