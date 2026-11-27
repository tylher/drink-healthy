"use client";

import { LazyMotion, MotionConfig, domAnimation, m } from "motion/react";

/* Five stages of an event booking. `reached` is how many are done (0 to 5).
   When a stage is reached, its node fills, draws a check and sends out a ring,
   one after another, so progress feels earned. Horizontal on wide screens,
   vertical on phones. */

const EASE = [0.22, 1, 0.36, 1];
export const STAGES = [
  { label: "Request sent", hint: "We have your details" },
  { label: "Quote ready", hint: "Review and accept" },
  { label: "Date confirmed", hint: "Deposit received" },
  { label: "Paid in full", hint: "Balance received" },
  { label: "Delivered", hint: "Enjoy the day" },
];

export default function StatusStepper({ reached = 0, accent = "#8A1F45" }) {
  const n = STAGES.length;
  const fill = Math.max(0, Math.min(1, (Math.min(reached, n) - 1) / (n - 1)));
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <ol className="relative grid gap-6 sm:grid-cols-5 sm:gap-0" aria-label="Booking progress">
          {/* the track (desktop) */}
          <div className="absolute left-[10%] right-[10%] top-5 hidden h-1 rounded-full bg-ink/10 sm:block" aria-hidden="true">
            <m.div
              className="h-full origin-left rounded-full"
              style={{ background: accent }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: fill, transition: { duration: 1.1, ease: EASE } }}
            />
          </div>

          {STAGES.map((s, i) => {
            const done = reached > i;
            const current = reached === i;
            return (
              <li key={s.label} className="relative flex items-start gap-4 sm:flex-col sm:items-center sm:gap-3 sm:text-center" aria-current={current ? "step" : undefined}>
                <span className="relative grid size-10 shrink-0 place-items-center">
                  {done && (
                    <m.span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full"
                      style={{ border: `2px solid ${accent}` }}
                      initial={{ scale: 0.6, opacity: 0.9 }}
                      animate={{ scale: 2.4, opacity: 0, transition: { duration: 1, delay: 0.25 + i * 0.18 } }}
                    />
                  )}
                  <m.span
                    className="relative grid size-10 place-items-center rounded-full border-[3px] text-small font-semibold"
                    style={{
                      background: done ? accent : "#FBF6F4",
                      borderColor: done || current ? accent : "rgba(20,51,42,.25)",
                      color: done ? "#fff" : "#14332A",
                      transition: "background-color 400ms, border-color 400ms",
                    }}
                    initial={false}
                    animate={done ? { scale: [1, 1.25, 1], transition: { duration: 0.5, delay: 0.2 + i * 0.18 } } : { scale: 1 }}
                  >
                    {done ? (
                      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
                        <m.path
                          d="M5 12.5l4.5 4.5L19 7"
                          stroke="#fff"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1, transition: { duration: 0.4, delay: 0.3 + i * 0.18 } }}
                        />
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </m.span>
                </span>
                <span>
                  <span className={`block font-semibold ${done || current ? "text-ink" : "text-ink-soft"}`}>{s.label}</span>
                  <span className="block text-small text-ink-soft">{s.hint}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </LazyMotion>
    </MotionConfig>
  );
}