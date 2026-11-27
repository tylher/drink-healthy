"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  domAnimation,
  m,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { BEST_SELLERS } from "@/data/bestsellers";
import { INGREDIENTS } from "@/data/ingredients";
import { OCCASIONS, DEFAULT_OCCASION, STEPS, BACKDROP } from "@/data/events";
import { EVENT_SCENES } from "./EventScenes";

/* ---------------------------------------------------------------------------
   EVENTS: how booking us for an event works, then a button to the events page.
   Install:  npm i motion   (shared with the other sections)

   Nothing is booked here. The section explains the flow in four cards and sends
   the visitor to the events page, where they actually book.

   THE LEVEL RISE (scroll-driven, the one scripted moment)
   The section starts on the pale tint of the juice the ingredients section was
   showing, so it joins the page with no seam. As it scrolls into view, a dark
   liquid (that juice's deep colour, with its wavy surface) rises through it,
   faster than the scroll. The headline and the cards surface out of the liquid.
   A photo of a drinks table sits inside the liquid and rises with it.

   WHAT YOU CAN DO WITH IT
   - Pick what you are celebrating: every card's example line rolls over to match
     ("A wedding for about 80 guests"), and the choice is passed to the events page
     (/events?occasion=Wedding).
   - Hover a card (mouse): it tilts toward the pointer and a spotlight follows it.
   - Click "See the details" (or press Enter): the card flips to show what you do
     and what we do, with a burst of confetti. Only one card is open at a time.
   - Arrow keys move between the cards. On phones the cards swipe sideways.
   - The button is magnetic: it leans toward the pointer.
   Each card's illustration plays as the card scrolls into view, and the cards are
   "dealt" in one after another.

   HANDOFF: tint and liquid colour come from the juice last selected in the
   ingredients section (dataset.juiceId and the "juice:change" event).
   REDUCED MOTION: the liquid is already in place, no tilt, cards appear at once.
   --------------------------------------------------------------------------- */

const EASE = [0.22, 1, 0.36, 1];
const EASE_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const pad = (n) => String(n).padStart(2, "0");

// Each card borrows one juice's colour, so the row reads as a little palette
const CARD_ACCENTS = BEST_SELLERS.slice(0, STEPS.length).map((b) => b.accent);

/* A highlighted word in the juice colour, underlined with a stroke that draws in */
function Mark({ children, color, on }) {
  return (
    <span className="relative whitespace-nowrap" style={{ color }}>
      {children}
      <m.span
        aria-hidden="true"
        className="absolute -bottom-[0.04em] left-0 h-[0.07em] w-full origin-left rounded-full"
        style={{ background: color }}
        initial={false}
        animate={{ scaleX: on ? 1 : 0 }}
        transition={{ duration: 0.8, ease: EASE }}
      />
    </span>
  );
}

function Chip({ selected, onClick, accent, deep, children }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className="min-h-11 rounded-full border px-4 py-2.5 text-small font-semibold"
      style={{
        borderColor: selected ? accent : "rgba(251,246,244,0.3)",
        background: selected ? accent : "transparent",
        color: selected ? deep : "#FBF6F4",
        transition: `background-color 300ms ${EASE_CSS}, border-color 300ms ${EASE_CSS}, color 300ms ${EASE_CSS}`,
      }}
    >
      {children}
    </button>
  );
}

/* Confetti that pops out of a card when it opens. Remounts on every new burstKey. */
function Burst({ burstKey, color }) {
  const dots = useMemo(
    () =>
      Array.from({ length: 16 }, (_, k) => {
        const a = (k / 16) * Math.PI * 2 + (k % 2 ? 0.2 : 0);
        const dist = 70 + ((k * 41) % 70);
        return { x: Math.cos(a) * dist, y: Math.sin(a) * dist - 20, s: 5 + ((k * 3) % 6) };
      }),
    []
  );
  if (!burstKey) return null;
  return (
    <span key={burstKey} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/3 z-20">
      {dots.map((d, k) => (
        <m.span
          key={k}
          className="absolute rounded-full"
          style={{ width: d.s, height: d.s, left: -d.s / 2, top: -d.s / 2, background: k % 3 ? color : "#FBF6F4" }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: d.x, y: d.y, opacity: 0, scale: 0.4, transition: { duration: 0.95, ease: EASE } }}
        />
      ))}
    </span>
  );
}

/* A button that leans toward the pointer */
function Magnetic({ enabled, children }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16 });
  const sy = useSpring(y, { stiffness: 220, damping: 16 });
  return (
    <m.div
      className="-m-6 inline-block p-6"
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        if (!enabled) return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * 0.22);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.3);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </m.div>
  );
}

/* One step card: tilts toward the pointer, spotlight follows it, flips to the details */
function StepCard({ step, index, total, accent, deep, occasion, flipped, burstKey, onToggle, fine, reduce }) {
  const Scene = EVENT_SCENES[step.scene];
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [hovered, setHovered] = useState(false);

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 180, damping: 18 });
  const sry = useSpring(ry, { stiffness: 180, damping: 18 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const spot = useMotionTemplate`radial-gradient(240px circle at ${gx}% ${gy}%, ${accent}45, transparent 70%)`;

  const move = (e) => {
    if (!fine || reduce || flipped) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 14);
    rx.set((0.5 - py) * 14);
    gx.set(px * 100);
    gy.set(py * 100);
    setHovered(true);
  };
  const leave = () => {
    rx.set(0);
    ry.set(0);
    setHovered(false);
  };

  const example = step.example(occasion);
  // The face that is turned away must not be reachable by keyboard or screen reader.
  // visibility flips halfway through the turn (0.4s of the 0.8s flip).
  const face = (visible) => ({
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
    visibility: visible ? "visible" : "hidden",
    transition: "visibility 0s linear 0.4s",
  });

  return (
    <m.div
      ref={ref}
      className="relative h-full"
      style={{ rotateX: srx, rotateY: sry, transformStyle: "preserve-3d" }}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <m.div
        className="grid h-full [&>*]:col-start-1 [&>*]:row-start-1"
        style={{ transformStyle: "preserve-3d" }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: reduce ? 0 : 0.8, ease: EASE }}
      >
        {/* ---------- FRONT ---------- */}
        <div
          className="relative flex flex-col rounded-panel border p-5"
          style={{
            ...face(!flipped),
            borderColor: `${accent}66`,
            background: `linear-gradient(165deg, ${accent}26, rgba(251,246,244,0.05) 55%)`,
          }}
        >
          <m.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-panel"
            style={{ background: spot, opacity: hovered ? 1 : 0, transition: "opacity 300ms" }}
          />

          <div className="relative flex items-start justify-between">
            <span
              aria-hidden="true"
              className="font-display text-[3.25rem] leading-none"
              style={{ color: "transparent", WebkitTextStroke: `1.5px ${accent}` }}
            >
              {pad(index + 1)}
            </span>
            <span
              className="rounded-full px-3 py-1 text-small font-semibold"
              style={{ background: `${accent}33`, color: accent }}
            >
              Step {index + 1} of {total}
            </span>
          </div>

          <div className="relative mt-3 aspect-[3/2] overflow-hidden rounded-card" style={{ background: `${accent}1F` }}>
            <Scene on={inView} accent={accent} />
          </div>

          <h3 className="relative mt-5 font-display text-h3">{step.title}</h3>
          <p className="relative mt-2 text-body">{step.text}</p>

          {/* ticket stub: the example changes with the occasion */}
          <div className="relative mt-auto pt-5">
            <div className="border-t-2 border-dashed border-pith/25 pt-4">
              <p className="text-small">For example</p>
              <div className="relative mt-1 min-h-[2.75rem] overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <m.p
                    key={example}
                    className="font-semibold"
                    style={{ color: accent }}
                    initial={{ y: 18, opacity: 0 }}
                    animate={{ y: 0, opacity: 1, transition: { duration: 0.4, ease: EASE } }}
                    exit={{ y: -18, opacity: 0, transition: { duration: 0.2 } }}
                  >
                    {example}
                  </m.p>
                </AnimatePresence>
              </div>
              <button
                type="button"
                data-card-btn
                aria-expanded={flipped}
                onClick={onToggle}
                className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-2 underline-offset-[0.4em] hover:decoration-4"
              >
                See the details
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* ---------- BACK ---------- */}
        <div
          className="relative flex flex-col rounded-panel border p-5"
          style={{
            ...face(flipped),
            transform: "rotateY(180deg)",
            borderColor: accent,
            background: `linear-gradient(165deg, ${accent}40, ${deep} 70%)`,
          }}
        >
          <p className="text-small font-semibold" style={{ color: accent }}>
            Step {index + 1} of {total}
          </p>
          <h3 className="mt-1 font-display text-h3">{step.title}</h3>

          {[
            ["You", step.you],
            ["We", step.we],
          ].map(([who, lines]) => (
            <div key={who} className="mt-5">
              <p className="text-small font-semibold" style={{ color: accent }}>
                {who}
              </p>
              <ul className="mt-2 space-y-2">
                {lines.map((l) => (
                  <li key={l} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-full" style={{ background: accent }} />
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <button
            type="button"
            data-card-btn
            aria-expanded={flipped}
            onClick={onToggle}
            className="mt-auto inline-flex min-h-11 items-center gap-2 self-start pt-5 font-semibold underline decoration-2 underline-offset-[0.4em] hover:decoration-4"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
            Back to the step
          </button>
        </div>
      </m.div>

      <Burst burstKey={burstKey} color={accent} />
    </m.div>
  );
}

export default function Events() {
  const reduce = useReducedMotion();
  const sectionRef = useRef(null);
  const reduceRef = useRef(false);

  const [juiceId, setJuiceId] = useState(BEST_SELLERS[0].id);
  const [revealed, setRevealed] = useState(false);
  const [occasionId, setOccasionId] = useState(null);
  const [open, setOpen] = useState(null); // index of the flipped card, or null
  const [bursts, setBursts] = useState(() => STEPS.map(() => 0));
  const [fine, setFine] = useState(false);
  const [note, setNote] = useState("");

  const juice = BEST_SELLERS.find((b) => b.id === juiceId) ?? BEST_SELLERS[0];
  const { deep, accent } = juice;
  const tint = INGREDIENTS[juice.id]?.tint ?? "#F6DEE6";
  const occasion = OCCASIONS.find((o) => o.id === occasionId) ?? DEFAULT_OCCASION;

  /* ---------- the level rise ---------- */
  // 0 when the section's top edge reaches the bottom of the screen,
  // 1 when it has climbed to a quarter of the way down.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start 25%"],
  });
  const prog = useTransform(scrollYProgress, (v) => (reduceRef.current ? 1 : v));
  const liquidY = useTransform(prog, (v) => `${(1 - v) * 60}svh`);
  const revealOpacity = useTransform(prog, (v) => clamp01((v - 0.5) / 0.4));
  const revealY = useTransform(prog, (v) => `${(1 - clamp01((v - 0.5) / 0.4)) * 28}px`);
  useMotionValueEvent(prog, "change", (v) => setRevealed(v > 0.8));

  useEffect(() => {
    reduceRef.current = !!reduce;
    setRevealed(reduce ? true : prog.get() > 0.8);
  }, [reduce, prog]);

  useEffect(() => {
    setFine(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  /* ---------- colour handed over from the ingredients section ---------- */
  useEffect(() => {
    const initial = document.documentElement.dataset.juiceId;
    if (initial) setJuiceId(initial);
    const onJuice = (e) => setJuiceId(e.detail.id);
    window.addEventListener("juice:change", onJuice);
    return () => window.removeEventListener("juice:change", onJuice);
  }, []);

  /* ---------- interaction ---------- */
  const toggle = (i) => {
    const opening = open !== i;
    setOpen(opening ? i : null);
    if (opening) setBursts((b) => b.map((v, k) => (k === i ? v + 1 : v)));
    setNote(opening ? `Details for step ${i + 1}: ${STEPS[i].title}` : `Back to step ${i + 1}`);
  };

  const pickOccasion = (o) => {
    const next = occasionId === o.id ? null : o.id;
    setOccasionId(next);
    setNote(next ? `Examples now show a ${o.noun}` : "Examples reset");
  };

  // Arrow keys move between the visible card buttons
  const onListKeyDown = (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const buttons = [...e.currentTarget.querySelectorAll("[data-card-btn]")].filter(
      (b) => getComputedStyle(b).visibility !== "hidden"
    );
    const at = buttons.indexOf(document.activeElement);
    if (at < 0) return;
    e.preventDefault();
    buttons[(at + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length]?.focus();
  };

  const planHref = occasion.id ? `/events?occasion=${encodeURIComponent(occasion.label)}` : "/events";
  const buttonStyle = { background: accent, color: deep, "--btn-fill": "#FBF6F4" };

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <section
          id="events"
          ref={sectionRef}
          aria-labelledby="events-title"
          className="on-dark relative isolate overflow-hidden text-pith"
          style={{ backgroundColor: tint, transition: `background-color 800ms ${EASE_CSS}` }}
        >
          {/* ---------- the rising liquid ---------- */}
          <m.div aria-hidden="true" className="liquid" style={{ background: deep, y: liquidY }}>
            <Image
              src={BACKDROP.src}
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-30 mix-blend-luminosity"
            />
            <div
              className="absolute inset-0 opacity-50"
              style={{ background: `radial-gradient(60% 55% at 78% 22%, ${juice.glow}, transparent 70%)` }}
            />
          </m.div>

          {/* ---------- content, surfacing out of the liquid ---------- */}
          <m.div className="wrap relative z-10 py-28 lg:py-36" style={{ opacity: revealOpacity, y: revealY }}>
            <div className="max-w-3xl">
              <h2 id="events-title" className="font-display text-display-lg">
                Drinks for the{" "}
                <Mark color={accent} on={revealed}>
                  day
                </Mark>{" "}
                people will{" "}
                <Mark color={accent} on={revealed}>
                  remember
                </Mark>
                .
              </h2>
              <p className="mt-6 max-w-[46ch] text-body-lg">
                Hosting a wedding, a birthday, an office party or anything in between? Here is how booking
                us works, from the first message to the last bottle.
              </p>

              {/* what are you celebrating? */}
              <fieldset className="mt-8">
                <legend className="text-small font-semibold">What are you celebrating?</legend>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {OCCASIONS.map((o) => (
                    <Chip
                      key={o.id}
                      selected={occasionId === o.id}
                      onClick={() => pickOccasion(o)}
                      accent={accent}
                      deep={deep}
                    >
                      {o.label}
                    </Chip>
                  ))}
                </div>
              </fieldset>
            </div>

            {/* ---------- the four step cards ---------- */}
            <ul
              onKeyDown={onListKeyDown}
              className="-mx-[var(--gutter)] mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-4 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0 lg:pb-0"
            >
              {STEPS.map((s, i) => (
                <m.li
                  key={s.id}
                  className="w-[82vw] max-w-[22rem] shrink-0 snap-center lg:w-auto lg:max-w-none lg:shrink"
                  style={{ perspective: 1200 }}
                  initial={reduce ? false : { opacity: 0, x: -50, rotate: -5 }}
                  whileInView={{
                    opacity: 1,
                    x: 0,
                    rotate: 0,
                    transition: { type: "spring", stiffness: 90, damping: 14, delay: i * 0.12 },
                  }}
                  viewport={{ once: true, amount: 0.15 }}
                >
                  <StepCard
                    step={s}
                    index={i}
                    total={STEPS.length}
                    accent={CARD_ACCENTS[i] ?? accent}
                    deep={deep}
                    occasion={occasion}
                    flipped={open === i}
                    burstKey={bursts[i]}
                    onToggle={() => toggle(i)}
                    fine={fine}
                    reduce={!!reduce}
                  />
                </m.li>
              ))}
            </ul>

            {/* ---------- the way to the events page ---------- */}
            <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Magnetic enabled={fine && !reduce}>
                <Link href={planHref} className="btn h-14 px-9" style={buttonStyle}>
                  Plan your event
                </Link>
              </Magnetic>
              <p className="max-w-[38ch] text-small">
                No payment to start. You only pay a deposit after you accept your quote.
              </p>
            </div>
          </m.div>

          <p className="sr-only" aria-live="polite">
            {note}
          </p>
        </section>
      </LazyMotion>
    </MotionConfig>
  );
}