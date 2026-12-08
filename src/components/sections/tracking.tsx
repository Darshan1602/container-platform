"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { contact, demoShipments, sections, type TrackingRecord } from "@/content/site";
import { lookupShipment, trackingNumberSchema, trackingStages } from "@/lib/tracking";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/cn";

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "invalid"; message: string }
  | { kind: "missing"; number: string }
  | { kind: "found"; record: TrackingRecord };

export function Tracking() {
  const sectionRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const inputId = useId();
  const errorId = useId();

  async function search(raw: string) {
    const parsed = trackingNumberSchema.safeParse(raw);
    if (!parsed.success) {
      setState({ kind: "invalid", message: parsed.error.issues[0].message });
      inputRef.current?.focus();
      return;
    }
    setState({ kind: "loading" });
    const record = await lookupShipment(parsed.data);
    setState(record ? { kind: "found", record } : { kind: "missing", number: parsed.data });
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void search(value);
  }

  const record = state.kind === "found" ? state.record : null;
  const stageIndex = record ? trackingStages.findIndex((s) => s.id === record.stage) : -1;

  useGSAP(
    () => {
      if (!record || prefersReducedMotion()) return;
      const tl = gsap.timeline();
      tl.from("[data-result]", { y: 24, autoAlpha: 0, duration: 0.6, ease: "settle" })
        .fromTo(
          "[data-stage-fill]",
          { scaleX: 0 },
          { scaleX: stageIndex / (trackingStages.length - 1), duration: 1.2, ease: "freight" },
          0.2,
        )
        .from("[data-stage-dot]", { scale: 0, duration: 0.4, ease: "settle", stagger: 0.12 }, 0.3)
        .from("[data-event]", { x: -16, autoAlpha: 0, duration: 0.5, ease: "settle", stagger: 0.08 }, 0.5);
    },
    { scope: sectionRef, dependencies: [record] },
  );

  const invalid = state.kind === "invalid";

  return (
    <section id="tracking" ref={sectionRef} aria-labelledby="tracking-title" className="relative border-t border-line bg-deck">
      <div aria-hidden className="grid-lines pointer-events-none absolute inset-0 opacity-20" />
      <div className="relative mx-auto grid w-full max-w-[1500px] gap-14 px-5 py-24 md:px-10 md:py-32 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <SectionHeading id="tracking-title" {...sections.tracking} />

          <form onSubmit={onSubmit} noValidate className="mt-10" aria-busy={state.kind === "loading"}>
            <label htmlFor={inputId} className="mono block text-paper/80">
              Tracking number
            </label>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                ref={inputRef}
                id={inputId}
                name="tracking"
                type="text"
                inputMode="text"
                autoComplete="off"
                spellCheck={false}
                placeholder="MRL-000000"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                aria-invalid={invalid || undefined}
                aria-describedby={invalid ? errorId : undefined}
                className={cn(
                  "min-h-12 flex-1 border bg-ink px-4 font-mono text-base tracking-[0.12em] text-paper uppercase placeholder:text-steel/50 focus:border-signal focus:outline-none",
                  invalid ? "border-signal" : "border-line",
                )}
              />
              <Button type="submit" disabled={state.kind === "loading"}>
                {state.kind === "loading" ? "Searching…" : "Track"}
              </Button>
            </div>
            {invalid ? (
              <p id={errorId} role="alert" className="mt-3 text-sm text-signal">
                {state.message}
              </p>
            ) : null}
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mono text-steel">Try</span>
            {demoShipments.map((s) => (
              <button
                key={s.number}
                type="button"
                onClick={() => {
                  setValue(s.number);
                  void search(s.number);
                }}
                className="mono inline-flex min-h-11 cursor-pointer items-center border border-line px-3 text-paper/80 transition-colors hover:border-signal hover:text-signal"
              >
                {s.number}
              </button>
            ))}
          </div>
        </div>

        <div aria-live="polite" className="min-h-[22rem]">
          {state.kind === "missing" ? (
            <div className="border border-line bg-ink p-7 md:p-9">
              <p className="mono text-signal">No result</p>
              <p className="lede mt-4">
                We couldn&apos;t find {state.number}. Check the number, or email{" "}
                <a href={`mailto:${contact.email}`} className="text-paper underline decoration-signal underline-offset-4">
                  {contact.email}
                </a>
                .
              </p>
            </div>
          ) : null}

          {record ? (
            <article data-result className="border border-line bg-ink p-7 md:p-9">
              <header className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="mono text-steel">Shipment</p>
                  <h3 className="display title-sub mt-2">{record.number}</h3>
                </div>
                <p className="mono border border-signal px-3 py-2 text-signal">
                  {trackingStages[stageIndex].label}
                </p>
              </header>
              <p className="copy mt-4">
                {record.origin} <span className="text-signal">→</span> {record.destination}
              </p>

              <div className="mt-10">
                <div className="relative mx-2 h-px bg-line">
                  <span data-stage-fill className="absolute inset-0 origin-left bg-signal" style={{ transform: `scaleX(${stageIndex / (trackingStages.length - 1)})` }} />
                  {trackingStages.map((s, i) => (
                    <span
                      key={s.id}
                      data-stage-dot
                      aria-hidden
                      className={cn(
                        "absolute top-1/2 block size-3 -translate-x-1/2 -translate-y-1/2 border",
                        i <= stageIndex ? "border-signal bg-signal" : "border-line bg-ink",
                      )}
                      style={{ left: `${(i / (trackingStages.length - 1)) * 100}%` }}
                    />
                  ))}
                </div>
                <ol className="mono mt-5 grid grid-cols-4 text-[0.65rem] sm:text-xs">
                  {trackingStages.map((s, i) => (
                    <li
                      key={s.id}
                      aria-current={i === stageIndex ? "step" : undefined}
                      className={cn(
                        i === 0 ? "text-left" : i === trackingStages.length - 1 ? "text-right" : "text-center",
                        i <= stageIndex ? "text-paper" : "text-steel/60",
                      )}
                    >
                      {s.label}
                    </li>
                  ))}
                </ol>
              </div>

              <ol className="mt-10 border-t border-line">
                {[...record.events].reverse().map((ev) => (
                  <li key={`${ev.when}-${ev.label}`} data-event className="grid gap-1 border-b border-line py-4 sm:grid-cols-[10rem_1fr_auto] sm:items-baseline sm:gap-6">
                    <span className="mono text-steel">{ev.when}</span>
                    <span className="text-paper">{ev.label}</span>
                    <span className="copy text-sm">{ev.place}</span>
                  </li>
                ))}
              </ol>
              <p className="mono mt-6 text-steel/60">Demo data. Live tracking connects later.</p>
            </article>
          ) : null}

          {state.kind === "idle" || state.kind === "loading" || state.kind === "invalid" ? (
            <div className="flex h-full min-h-[22rem] items-center justify-center border border-dashed border-line p-8 text-center">
              <p className="mono text-steel">
                {state.kind === "loading" ? "Locating vessel…" : "Results appear here"}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
