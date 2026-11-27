"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  LazyMotion,
  MotionConfig,
  domAnimation,
  m,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { BEST_SELLERS } from "@/data/bestsellers";
import { STEPS, FINALE } from "@/data/steps";
import { BrandMark, SCENES } from "./Scenes";

/* ---------------------------------------------------------------------------
   HOW ORDERING WORKS: a road map that fills as you scroll.
   Install:  npm i motion   (shared with the other sections)

   THE ROAD
   A winding road runs down the section. A lit copy of it (in each step's colour)
   is revealed from the top as the visitor scrolls, always up to the "reading line"
   (55% of the way down the screen), so the road fills to where they are looking.
   The beetroot brand mark rides the front edge of the fill like a vehicle.

   THE SURGE
   When the fill reaches a checkpoint: a flash of light, two shock rings, a burst
   of droplets, the node turns solid and draws a check mark, the step card lights
   up with an outline, and its illustration plays. Scroll back up and it all
   resets, ready to play again. The last checkpoint (the finale) shows the brand
   mark instead of a check and bursts bigger.

   THE ROAD BENDS AROUND THE CARDS
   Cards alternate left and right. The road bows away from each card, and
   checkpoints are measured from the real card positions, so it stays correct at
   any screen size or text length. On phones the road runs straight down the left.

   CURSOR COMPANION
   On devices with a mouse, a small beetroot mark follows the pointer inside this
   section (with a soft spring lag). It grows over buttons, links and cards, and
   hops when a checkpoint is reached. The real cursor stays visible: it is only a
   companion, so precision and accessibility are untouched. Off with reduced motion.

   HANDOFF FROM BEST SELLERS
   The top of the section starts on the dark tone of the juice the best sellers
   carousel last showed (read from document.documentElement.dataset.juiceDeep and
   the "juice:change" event) and fades into the pale page, like dawn.

   REDUCED MOTION: the road is fully lit, every step is already reached, no cursor.
   --------------------------------------------------------------------------- */

const EASE = [0.22, 1, 0.36, 1];
const EASE_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";
const ROAD_EDGE = "#0F2620";
const ROAD = "#1B3A2F";

const DESKTOP = { base: 50, amp: 11, width: 56 }; // road centre and bow, in % of width
const MOBILE = { base: 7, amp: 0, width: 34 };

/* ---------- road geometry ---------- */

// x (in % of width) of the road at height y (0 to 1000), easing between knots
function roadX(y, knots) {
  if (y <= knots[0].y) return knots[0].x;
  for (let i = 1; i < knots.length; i++) {
    if (y <= knots[i].y) {
      const a = knots[i - 1];
      const b = knots[i];
      const u = (y - a.y) / (b.y - a.y || 1);
      return a.x + (b.x - a.x) * ((1 - Math.cos(Math.PI * u)) / 2);
    }
  }
  return knots[knots.length - 1].x;
}

// The road bows away from each card: cards on the left push it right, and so on
function buildKnots(stops, cfg) {
  const knots = [{ y: 0, x: cfg.base }];
  stops.forEach((f, i) => knots.push({ y: f * 1000, x: cfg.base + (i % 2 === 0 ? 1 : -1) * cfg.amp }));
  knots.push({ y: 1000, x: cfg.base });
  return knots;
}

function roadPath(knots) {
  let d = "";
  for (let y = 0; y <= 1000; y += 4) {
    d += `${y === 0 ? "M" : "L"}${roadX(y, knots).toFixed(2)} ${y} `;
  }
  return d;
}

function useIsDesktop() {
  const [desktop, setDesktop] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return desktop;
}

/* ---------- a checkpoint on the road, with the surge ---------- */

const glow = {
  off: { opacity: 0, scale: 0.4 },
  on: { opacity: [0, 1, 0.4], scale: [0.4, 1.5, 1.15], transition: { duration: 1.5, times: [0, 0.25, 1], ease: "easeOut" } },
};
const ring = (delay) => ({
  off: { opacity: 0, scale: 0.5 },
  on: { opacity: [0.9, 0], scale: [0.6, 3.4], transition: { duration: 1.15, delay, ease: "easeOut" } },
});
const nodeVariants = {
  off: { scale: 1 },
  on: { scale: [1, 1.4, 1], transition: { duration: 0.6, ease: EASE } },
};

function Waypoint({ item, index, on, finale, left, top, size }) {
  const dots = useMemo(() => {
    const count = finale ? 18 : 10;
    return Array.from({ length: count }, (_, k) => {
      const a = (k / count) * Math.PI * 2 + (k % 2 ? 0.25 : 0);
      const dist = (finale ? 90 : 66) + ((k * 37) % 44);
      return { x: Math.cos(a) * dist, y: Math.sin(a) * dist, s: 5 + ((k * 3) % 5) };
    });
  }, [finale]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
      style={{ left, top }}
    >
      <m.div
        initial="off"
        animate={on ? "on" : "off"}
        className="relative grid place-items-center"
        style={{ width: size, height: size }}
      >
        {/* the flash */}
        <m.span
          variants={glow}
          className="absolute rounded-full"
          style={{
            inset: -size * 1.7,
            background: `radial-gradient(closest-side, ${item.accent}, transparent)`,
          }}
        />
        {/* two shock rings */}
        {[0, 0.18].map((d) => (
          <m.span
            key={d}
            variants={ring(d)}
            className="absolute inset-0 rounded-full"
            style={{ border: `2px solid ${item.accent}` }}
          />
        ))}
        {/* droplets bursting out */}
        {dots.map((d, k) => (
          <m.span
            key={k}
            className="absolute left-1/2 top-1/2 rounded-full"
            style={{ width: d.s, height: d.s, marginLeft: -d.s / 2, marginTop: -d.s / 2, background: item.accent }}
            variants={{
              off: { opacity: 0, x: 0, y: 0, scale: 0.3 },
              on: { opacity: [0, 1, 0], x: [0, d.x], y: [0, d.y], scale: [0.3, 1, 0.5], transition: { duration: 0.95, ease: EASE, times: [0, 0.3, 1] } },
            }}
          />
        ))}

        {/* the node */}
        <m.span
          variants={nodeVariants}
          className="relative grid place-items-center rounded-full border-[3px] font-semibold"
          style={{
            width: size,
            height: size,
            background: on ? item.accent : "#FBF6F4",
            borderColor: on ? item.accent : "#14332A",
            color: "#14332A",
            transition: `background-color 400ms ${EASE_CSS}, border-color 400ms ${EASE_CSS}`,
          }}
        >
          {finale ? (
            <m.span
              className="block"
              variants={{ off: { scale: 0.6, opacity: 0.5 }, on: { scale: 1, opacity: 1, transition: { type: "spring", stiffness: 240, damping: 14, delay: 0.1 } } }}
            >
              <BrandMark className="size-10" />
            </m.span>
          ) : (
            <>
              <m.span className="absolute" variants={{ off: { opacity: 1 }, on: { opacity: 0, transition: { duration: 0.15 } } }}>
                {index + 1}
              </m.span>
              <svg viewBox="0 0 24 24" className="size-6" fill="none">
                <m.path
                  d="M5 12.5l4.5 4.5L19 7"
                  stroke="#fff"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  variants={{ off: { pathLength: 0, opacity: 0 }, on: { pathLength: 1, opacity: 1, transition: { duration: 0.4, delay: 0.15, ease: EASE } } }}
                />
              </svg>
            </>
          )}
        </m.span>
      </m.div>
    </div>
  );
}

/* ---------- cards ---------- */

function StepCard({ item, index, total, on }) {
  const Scene = SCENES[item.scene];
  return (
    <article
      data-cursor-grow
      className="w-full max-w-[30rem] rounded-panel bg-white p-4 lg:w-[min(30rem,32%)] lg:min-w-[21rem] lg:p-5"
      style={{
        opacity: on ? 1 : 0.72,
        transform: on ? "none" : "scale(0.97)",
        boxShadow: on
          ? `0 0 0 2px ${item.accent}, 0 28px 60px -24px ${item.accent}`
          : "0 1px 2px rgba(59,12,29,.06), 0 12px 32px -16px rgba(59,12,29,.2)",
        transition: `opacity 700ms ${EASE_CSS}, transform 700ms ${EASE_CSS}, box-shadow 700ms ${EASE_CSS}`,
      }}
    >
      <div className="aspect-[320/220] overflow-hidden rounded-card" style={{ background: item.tint }}>
        <Scene on={on} accent={item.accent} />
      </div>
      <p className="mt-5 text-small font-semibold" style={{ color: item.ink }}>
        Step {index + 1} of {total}
      </p>
      <h3 className="mt-1 font-display text-h2">
        {item.title[0]} <span style={{ color: item.ink }}>{item.title[1]}</span>
      </h3>
      <p className="mt-3 text-body-lg text-ink-soft">{item.text}</p>
    </article>
  );
}

function Finale({ item, on }) {
  return (
    <div
      data-cursor-grow
      className="w-full max-w-[34rem] lg:w-[min(34rem,34%)] lg:min-w-[20rem]"
      style={{ opacity: on ? 1 : 0.72, transition: `opacity 700ms ${EASE_CSS}` }}
    >
      <h3 className="font-display text-[length:clamp(2.75rem,6vw,5.5rem)] leading-[0.95] tracking-[-0.03em]">
        {item.title[0]} <span style={{ color: item.ink }}>{item.title[1]}</span>
      </h3>
      <p className="mt-5 text-body-lg text-ink-soft">{item.text}</p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Link href={item.primary.href} className="btn btn-primary h-14 px-7">
          {item.primary.label}
        </Link>
        <Link href={item.secondary.href} className="btn btn-ghost h-14 px-7">
          {item.secondary.label}
        </Link>
      </div>
    </div>
  );
}

/* ---------- the cursor companion ---------- */

const hop = { rotate: [0, -18, 12, 0], y: [0, -10, 0], transition: { duration: 0.7 } };

function BrandCursor({ targetRef, pulse, enabled }) {
  const x = useMotionValue(-80);
  const y = useMotionValue(-80);
  const sx = useSpring(x, { stiffness: 260, damping: 24, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 260, damping: 24, mass: 0.5 });
  const [state, setState] = useState("hidden"); // hidden | idle | grow

  useEffect(() => {
    const el = targetRef.current;
    if (!el || !enabled) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e) => {
      x.set(e.clientX + 14);
      y.set(e.clientY + 14);
      setState(e.target.closest?.("a,button,[data-cursor-grow]") ? "grow" : "idle");
    };
    const leave = () => setState("hidden");
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [targetRef, enabled, x, y]);

  if (!enabled) return null;
  return (
    <m.div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[80]" style={{ x: sx, y: sy }}>
      <m.div
        animate={{ opacity: state === "hidden" ? 0 : 1, scale: state === "hidden" ? 0.4 : state === "grow" ? 1.35 : 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <m.div
          variants={{ hopA: hop, hopB: hop }}
          animate={pulse === 0 ? undefined : pulse % 2 ? "hopA" : "hopB"}
        >
          <BrandMark className="size-9" />
        </m.div>
      </m.div>
    </m.div>
  );
}

/* ---------- the section ---------- */

export default function HowItWorks() {
  const reduce = useReducedMotion();
  const gradId = useId().replace(/:/g, "");
  const sectionRef = useRef(null);
  const containerRef = useRef(null);
  const rowRefs = useRef([]);
  const sizeRef = useRef({ w: 1000, h: 2000 });
  const knotsRef = useRef([]);
  const stopsRef = useRef([]);
  const reduceRef = useRef(false);
  const reachedRef = useRef(0);

  const desktop = useIsDesktop();
  const cfg = desktop ? DESKTOP : MOBILE;
  const items = useMemo(() => [...STEPS, FINALE], []);
  const n = items.length;

  const [stops, setStops] = useState(() => items.map((_, i) => (i + 0.5) / n));
  const [reached, setReached] = useState(0);
  const [pulse, setPulse] = useState(0);
  const [deep, setDeep] = useState(BEST_SELLERS[0].deep);

  const knots = useMemo(() => buildKnots(stops, cfg), [stops, cfg]);
  const d = useMemo(() => roadPath(knots), [knots]);
  knotsRef.current = knots;
  stopsRef.current = stops;

  /* ---------- measure where each step really is ---------- */
  const measure = useCallback(() => {
    const c = containerRef.current;
    if (!c) return;
    const cr = c.getBoundingClientRect();
    if (!cr.height) return;
    sizeRef.current = { w: cr.width, h: cr.height };
    const next = rowRefs.current.map((el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return (r.top - cr.top + r.height / 2) / cr.height;
    });
    if (next.some((v) => v == null)) return;
    setStops((prev) =>
      prev.length === next.length && prev.every((v, i) => Math.abs(v - next[i]) < 0.0005) ? prev : next
    );
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    rowRefs.current.forEach((el) => el && ro.observe(el));
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure, desktop]);

  /* ---------- scroll progress: 0 when the road top reaches the reading line,
                  1 when its bottom does ---------- */
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 55%", "end 55%"],
  });
  const prog = useTransform(scrollYProgress, (v) => (reduceRef.current ? 1 : v));
  const clip = useTransform(prog, (v) => `inset(0 0 ${((1 - v) * 100).toFixed(2)}% 0)`);
  const tipX = useTransform(prog, (v) => (roadX(v * 1000, knotsRef.current) / 100) * sizeRef.current.w);
  const tipY = useTransform(prog, (v) => v * sizeRef.current.h);
  const tilt = useTransform(prog, (v) => {
    const y = v * 1000;
    const dx = roadX(y + 4, knotsRef.current) - roadX(y - 4, knotsRef.current);
    const slope = (dx * (sizeRef.current.w / 100)) / (8 * (sizeRef.current.h / 1000));
    return Math.max(-14, Math.min(14, Math.atan(slope) * 57.3 * 0.7));
  });

  const update = useCallback((v) => {
    const c = stopsRef.current.filter((f) => v >= f).length;
    if (c === reachedRef.current) return;
    if (c > reachedRef.current) setPulse((x) => x + 1);
    reachedRef.current = c;
    setReached(c);
  }, []);

  useMotionValueEvent(prog, "change", update);

  useEffect(() => {
    reduceRef.current = !!reduce;
    if (reduce) {
      reachedRef.current = n;
      setReached(n);
    } else {
      update(prog.get());
    }
  }, [reduce, n, prog, update]);

  // checkpoint positions can move after measuring, so recount
  useEffect(() => {
    if (!reduceRef.current) update(prog.get());
  }, [stops, prog, update]);

  /* ---------- colour handed over from the best sellers ---------- */
  useEffect(() => {
    const initial = document.documentElement.dataset.juiceDeep;
    if (initial) setDeep(initial);
    const onTone = (e) => setDeep(e.detail.deep);
    window.addEventListener("juice:change", onTone);
    return () => window.removeEventListener("juice:change", onTone);
  }, []);

  const roadW = cfg.width;
  const nodeSize = desktop ? 48 : 40;
  const finaleSize = desktop ? 76 : 60;

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <section
          id="how-it-works"
          ref={sectionRef}
          aria-labelledby="how-title"
          className="relative isolate overflow-x-clip bg-pith text-ink"
        >
          {/* Dawn: the best sellers' dark tone fades into the pale page */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[34rem]"
            style={{ background: `linear-gradient(to bottom, ${deep} 0%, ${deep} 42%, transparent 100%)` }}
          />

          <div className="wrap relative pb-28 pt-24 lg:pt-32">
            <header className="max-w-2xl text-pith">
              <h2 id="how-title" className="font-display text-h1">
                How ordering works
              </h2>
              <p className="mt-4 text-body-lg">From your screen to your door in five steps.</p>
            </header>

            {/* ---------- the road ---------- */}
            <div ref={containerRef} className="relative mt-14">
              {/* unlit road */}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 1000"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <path d={d} fill="none" stroke={ROAD_EDGE} strokeWidth={roadW + 8} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                <path d={d} fill="none" stroke={ROAD} strokeWidth={roadW} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                <path d={d} fill="none" stroke="#FBF6F4" strokeOpacity=".5" strokeWidth="3" strokeDasharray="14 18" vectorEffect="non-scaling-stroke" />
              </svg>

              {/* lit road, revealed from the top as you scroll */}
              <m.svg
                aria-hidden="true"
                viewBox="0 0 100 1000"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                style={{ clipPath: clip }}
              >
                <defs>
                  <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1000">
                    <stop offset="0" stopColor={items[0].accent} />
                    {items.map((it, i) => (
                      <stop key={it.id} offset={stops[i]} stopColor={it.accent} />
                    ))}
                    <stop offset="1" stopColor={items[n - 1].accent} />
                  </linearGradient>
                </defs>
                <path d={d} fill="none" stroke={`url(#${gradId})`} strokeOpacity=".28" strokeWidth={roadW + 44} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                <path d={d} fill="none" stroke={`url(#${gradId})`} strokeWidth={roadW} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                <path d={d} fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="3" strokeDasharray="14 18" vectorEffect="non-scaling-stroke" />
              </m.svg>

              {/* checkpoints */}
              {items.map((it, i) => (
                <Waypoint
                  key={it.id}
                  item={it}
                  index={i}
                  on={reached > i}
                  finale={i === n - 1}
                  left={`${roadX(stops[i] * 1000, knots)}%`}
                  top={`${stops[i] * 100}%`}
                  size={i === n - 1 ? finaleSize : nodeSize}
                />
              ))}

              {/* the traveller: the brand mark riding the front of the fill */}
              <m.div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 z-30"
                style={{ x: tipX, y: tipY }}
              >
                <m.div
                  className="-ml-6 -mt-6 grid size-12 place-items-center rounded-full bg-white"
                  style={{ rotate: tilt, boxShadow: "0 0 0 3px #FBF6F4, 0 10px 24px -6px rgba(59,12,29,.45)" }}
                >
                  <BrandMark className="size-8" />
                </m.div>
              </m.div>

              {/* the steps */}
              <ol className="relative z-10 list-none">
                {items.map((it, i) => (
                  <li
                    key={it.id}
                    ref={(el) => {
                      rowRefs.current[i] = el;
                    }}
                    className={`flex min-h-[36rem] items-center pl-[17%] lg:min-h-[62svh] lg:pl-0 ${
                      i % 2 === 0 ? "lg:justify-start" : "lg:justify-end"
                    }`}
                  >
                    {i === n - 1 ? (
                      <Finale item={it} on={reached > i} />
                    ) : (
                      <StepCard item={it} index={i} total={STEPS.length} on={reached > i} />
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <BrandCursor targetRef={sectionRef} pulse={pulse} enabled={!reduce} />
        </section>
      </LazyMotion>
    </MotionConfig>
  );
}