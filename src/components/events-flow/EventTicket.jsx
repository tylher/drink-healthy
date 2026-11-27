"use client";

import { useId } from "react";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import { menuItem } from "@/data/menu";
import { BrandMark } from "@/components/home/Scenes";

/* The event brief as a paper ticket. It fills in live as the form is completed, so
   the visitor sees their event taking shape. Display only: it never submits anything. */

const EASE = [0.22, 1, 0.36, 1];
const WINDOWS = { morning: "Morning", afternoon: "Afternoon", evening: "Evening", "not-sure": "Time to be confirmed" };

// Notches punched out of both sides at the tear line
const NOTCH =
  "radial-gradient(circle 12px at 0% 63%, #0000 98%, #000), radial-gradient(circle 12px at 100% 63%, #0000 98%, #000)";

function dateLabel(d) {
  if (!d) return "";
  return new Date(`${d}T00:00:00`).toLocaleDateString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function Row({ label, value, placeholder }) {
  return (
    <div className="flex items-start justify-between gap-5 border-b border-dashed border-[#1D2A24]/20 py-2.5">
      <dt className="shrink-0 text-[12px] uppercase tracking-wide text-[#1D2A24]/70">{label}</dt>
      <dd className="relative min-h-[1.4em] flex-1 overflow-hidden text-right text-[14px] font-bold leading-snug">
        <AnimatePresence mode="wait" initial={false}>
          <m.span
            key={value || "empty"}
            className="block"
            style={{ color: value ? "#1D2A24" : "rgba(29,42,36,.45)", fontWeight: value ? 700 : 400 }}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1, transition: { duration: 0.35, ease: EASE } }}
            exit={{ y: -14, opacity: 0, transition: { duration: 0.15 } }}
          >
            {value || placeholder}
          </m.span>
        </AnimatePresence>
      </dd>
    </div>
  );
}

export default function EventTicket({ data, step = 0, ready = false }) {
  const id = useId().replace(/:/g, "");
  const occasion = data.occasion === "Something else" ? data.occasionOther || "Something else" : data.occasion;
  const drinkNames = data.drinks.map((d) => menuItem(d)?.name).filter(Boolean);
  const drinks = drinkNames.length ? drinkNames.join(", ") : data.drinksSurprise ? "Suggest for me" : "";
  const guests = Number(data.guests) >= 5 ? `${data.guests} guests` : "";
  const when = [dateLabel(data.date), data.date ? WINDOWS[data.timeWindow] : ""].filter(Boolean).join(", ");

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <figure
          className="relative mx-auto w-full max-w-[24rem] bg-[#FFFDF7] px-6 pb-7 pt-6 font-mono text-[#1D2A24]"
          style={{
            WebkitMaskImage: NOTCH,
            maskImage: NOTCH,
            WebkitMaskComposite: "source-in",
            maskComposite: "intersect",
            filter: "drop-shadow(0 22px 30px rgba(20,51,42,0.22))",
            borderRadius: 18,
          }}
          aria-label="Your event brief so far"
        >
          <div className="flex items-center gap-3">
            <BrandMark className="size-9 shrink-0" />
            <div>
              <p className="font-bold tracking-wide">DRINK HEALTHY</p>
              <p className="text-[12px]">Event brief</p>
            </div>
          </div>

          <dl className="mt-3">
            <Row label="Occasion" value={occasion} placeholder="Tell us what you are celebrating" />
            <Row label="When" value={when} placeholder="Choose a date" />
            <Row label="Guests" value={guests} placeholder="How many guests" />
            <Row label="Venue" value={data.venueArea} placeholder="Where it is happening" />
            <Row label="Drinks" value={drinks} placeholder="Pick your flavours" />
            <Row label="For" value={data.name} placeholder="Your name" />
          </dl>

          {/* tear line and stub */}
          <div className="relative mt-5 border-t-2 border-dashed border-[#1D2A24]/35 pt-4">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-[#1D2A24]/70">Reference</p>
                <p className="font-bold">DHE-••••••••</p>
              </div>
              <svg viewBox="0 0 90 26" className="h-7 w-24" aria-hidden="true" preserveAspectRatio="none">
                {Array.from({ length: 30 }, (_, i) => (
                  <rect key={i} x={i * 3} y="0" width={1 + ((i * 7) % 3)} height="26" fill="#1D2A24" />
                ))}
              </svg>
            </div>
            <p className="mt-3 font-hand text-[22px] leading-none" style={{ color: "#8A1F45" }}>
              {ready ? "all set, ready to send!" : `step ${Math.min(step + 1, 5)} of 5`}
            </p>
          </div>

          <AnimatePresence>
            {ready && (
              <m.div
                key="stamp"
                aria-hidden="true"
                className="absolute bottom-16 right-4"
                initial={{ scale: 1.9, opacity: 0, rotate: -30 }}
                animate={{ scale: 1, opacity: 0.9, rotate: -12, transition: { type: "spring", stiffness: 300, damping: 18 } }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
              >
                <svg viewBox="0 0 100 100" className="size-24" style={{ mixBlendMode: "multiply" }}>
                  <circle cx="50" cy="50" r="46" fill="none" stroke="#8A1F45" strokeWidth="3" />
                  <circle cx="50" cy="50" r="38" fill="none" stroke="#8A1F45" strokeWidth="1.5" />
                  <path id={id} d="M50 50m-31 0a31 31 0 1 1 62 0a31 31 0 1 1-62 0" fill="none" />
                  <text fontSize="10.5" fontWeight="700" fill="#8A1F45" style={{ fontFamily: "var(--font-mono)" }}>
                    <textPath href={`#${id}`}>READY TO SEND • READY TO SEND •</textPath>
                  </text>
                  <text x="50" y="58" textAnchor="middle" fontSize="22" fill="#8A1F45" style={{ fontFamily: "var(--font-display)" }}>
                    DH
                  </text>
                </svg>
              </m.div>
            )}
          </AnimatePresence>
        </figure>
      </LazyMotion>
    </MotionConfig>
  );
}