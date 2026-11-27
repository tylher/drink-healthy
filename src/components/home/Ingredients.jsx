"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  domAnimation,
  m,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { BEST_SELLERS } from "@/data/bestsellers";
import { FruitGlyph } from "./Artwork";
import { BrandMark } from "./Scenes";
import { INGREDIENTS } from "@/data/ingredients";

/* ---------------------------------------------------------------------------
   INGREDIENTS: a juice list on the left, a paper receipt on the right.
   Install:  npm i motion   (shared with the other sections)

   Every juice has its own receipt: its own ingredients, amounts, handwritten
   notes, fruit tossed beside it and tint. The receipt changes length with the
   recipe (3 lines, 4 lines, ...).

   TWO MODES (same component)
   <Ingredients />          compact, for the home page. Pick a juice by clicking,
                            the keyboard or swiping. No extra scroll length.
   <Ingredients scroll />   for the /ingredients page. The stage pins to the screen
                            and scrolling moves the highlight from juice to juice
                            (about 55% of a screen of scroll per juice). Clicking
                            a juice scrolls to its place, so click and scroll agree.

   THE PRINT
   The paper feeds up out of a printer slot, header first, in 30 mechanical steps
   (a stepped easing, not a smooth slide). Then, one after another: each
   ingredient's little drawn doodle pops, the main ingredient gets a highlighter
   swipe, handwritten notes fade in, the barcode appears, and a rubber stamp
   thuds down. Fruit is tossed beside the receipt, one piece per ingredient.
   Changing juice tears the old receipt off (it flies up and away), then the new
   one prints.

   The receipt copy uses capitals on purpose: it imitates a printed receipt.

   HANDOFF: opens on the juice the best sellers last showed (dataset.juiceId), and
   publishes the juice it ends on, so the events section starts on that colour.
   --------------------------------------------------------------------------- */

const EASE = [0.22, 1, 0.36, 1];
const EASE_IN = [0.64, 0, 0.78, 0];
const EASE_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";
const SCROLL_PER_ITEM = 55; // svh of scrolling per juice in scroll mode
const PRINT_STEPS = 30;
const printEase = (t) => (t >= 1 ? 1 : Math.floor(t * PRINT_STEPS) / PRINT_STEPS);

// Merge the best sellers (names, prices, colours) with the ingredient detail
const ITEMS = BEST_SELLERS.filter((b) => INGREDIENTS[b.id]).map((b, i) => ({
  ...b,
  ...INGREDIENTS[b.id],
  no: String(i + 1).padStart(4, "0"),
}));

// Where the fruit lands around the receipt (percent of the receipt box)
const SLOTS = [
  { left: "-17%", top: "8%", size: "clamp(4.5rem, 9vw, 8rem)", rot: -18 },
  { left: "87%", top: "17%", size: "clamp(4rem, 7.5vw, 7rem)", rot: 14 },
  { left: "-15%", top: "52%", size: "clamp(4rem, 7vw, 6.5rem)", rot: 10 },
  { left: "91%", top: "58%", size: "clamp(4.5rem, 8vw, 7.5rem)", rot: -12 },
  { left: "60%", top: "88%", size: "clamp(3.5rem, 6vw, 5.5rem)", rot: 20 },
];

// Torn, zigzag bottom edge of the paper
const ZIGZAG = (() => {
  const teeth = 22;
  const s = 100 / teeth;
  let pts = "100% calc(100% - 10px)";
  for (let i = 0; i < teeth; i++) {
    pts += `, ${(100 - (i + 0.5) * s).toFixed(3)}% 100%, ${(100 - (i + 1) * s).toFixed(3)}% calc(100% - 10px)`;
  }
  return `polygon(0 0, 100% 0, ${pts})`;
})();

/* ---------- small pieces of the receipt ---------- */

function Dash() {
  return <div className="my-3 border-t-2 border-dashed border-[#1D2A24]/35" aria-hidden="true" />;
}

// A barcode built from the juice name, so each receipt has its own
function Barcode({ text, color }) {
  const bars = [];
  let x = 0;
  let i = 0;
  while (x < 118) {
    const c = text.charCodeAt(i % text.length);
    const w = 1 + (c % 3);
    bars.push(<rect key={i} x={x} y="0" width={w} height="28" fill={color} />);
    x += w + 1 + ((c >> 1) % 2);
    i++;
  }
  return (
    <svg viewBox="0 0 120 28" preserveAspectRatio="none" className="h-8 w-full" aria-hidden="true">
      {bars}
    </svg>
  );
}

// Rubber stamp, inked in the juice colour
function Stamp({ color }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 100 100" className="size-24" aria-hidden="true" style={{ mixBlendMode: "multiply" }}>
      <circle cx="50" cy="50" r="46" fill="none" stroke={color} strokeWidth="3" />
      <circle cx="50" cy="50" r="38" fill="none" stroke={color} strokeWidth="1.5" />
      <path id={id} d="M50 50m-31 0a31 31 0 1 1 62 0a31 31 0 1 1-62 0" fill="none" />
      <text fontSize="10.5" fontWeight="700" fill={color} style={{ fontFamily: "var(--font-mono)" }}>
        <textPath href={`#${id}`} startOffset="0">
          FRESH • MADE IN LAGOS • FRESH •
        </textPath>
      </text>
      <text x="50" y="58" textAnchor="middle" fontSize="22" fill={color} style={{ fontFamily: "var(--font-display)" }}>
        DH
      </text>
    </svg>
  );
}

function Receipt({ item, first }) {
  const base = first ? 0.35 : 0; // a beat before the very first print
  const showQty = item.lines.some((l) => l.qty);
  return (
    <div
      className="relative w-[min(23rem,86vw)] bg-[#FFFDF7] px-6 pb-12 pt-7 font-mono text-[13px] leading-snug text-[#1D2A24]"
      style={{ clipPath: ZIGZAG }}
    >
      {/* header */}
      <div className="flex items-center gap-3">
        <BrandMark className="size-9 shrink-0" />
        <div>
          <p className="font-bold tracking-wide">DRINK HEALTHY</p>
          <p className="text-[12px]">Made fresh in Lagos</p>
        </div>
      </div>
      <Dash />
      <p className="flex justify-between text-[12px]">
        <span>ORDER #{item.no}</span>
        <span>{item.size.toUpperCase()}</span>
      </p>
      <p className="mt-1 text-[16px] font-bold uppercase leading-tight">{item.name}</p>
      <Dash />
      <p className="flex justify-between text-[11px] opacity-70">
        <span>INGREDIENT</span>
        {showQty && <span>AMOUNT</span>}
      </p>

      {/* ingredient lines */}
      <ul className="mt-1">
        {item.lines.map((line, i) => {
          const d = base + 0.9 + i * 0.28;
          return (
            <li key={line.name} className="py-2">
              <div className="flex items-end gap-2">
                <m.span
                  className="size-7 shrink-0"
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{
                    scale: 1,
                    rotate: i % 2 ? 6 : -6,
                    transition: { type: "spring", stiffness: 260, damping: 14, delay: d },
                  }}
                >
                  <FruitGlyph kind={line.kind} />
                </m.span>

                <span className="relative isolate font-bold uppercase">
                  {line.hero && (
                    <m.span
                      aria-hidden="true"
                      className="absolute -inset-x-1 bottom-0 -z-10 h-[62%] origin-left"
                      style={{ background: `${item.accent}59` }}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1, transition: { duration: 0.6, ease: EASE, delay: d + 0.25 } }}
                    />
                  )}
                  {line.name}
                </span>

                <span className="mb-1 flex-1 border-b-2 border-dotted border-[#1D2A24]/35" aria-hidden="true" />
                {line.qty && <span className="text-right">{line.qty}</span>}
              </div>
              {line.note && (
                <m.p
                  className="ml-9 font-hand text-[21px] leading-none"
                  style={{ color: item.ink }}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE, delay: d + 0.3 } }}
                >
                  {line.note}
                </m.p>
              )}
            </li>
          );
        })}
      </ul>

      <Dash />
      <div className="flex items-end justify-between">
        <span className="text-[15px] font-bold">TOTAL</span>
        <span className="price text-[22px] font-bold">{item.price}</span>
      </div>

      <div className="mt-4 hidden lg:block">
        <Barcode text={item.name.toUpperCase()} color="#1D2A24" />
      </div>

      <m.p
        className="mt-3 -rotate-2 font-hand text-[28px] leading-none"
        style={{ color: item.ink }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.6, delay: base + 1.9 } }}
      >
        {item.thanks}
      </m.p>

      {/* the stamp thuds down last */}
      <m.div
        className="absolute bottom-10 right-3"
        initial={{ scale: 1.9, opacity: 0, rotate: -30 }}
        animate={{
          scale: 1,
          opacity: 0.9,
          rotate: -12,
          transition: { type: "spring", stiffness: 300, damping: 18, delay: base + 2.2 },
        }}
      >
        <Stamp color={item.ink} />
      </m.div>
    </div>
  );
}

/* Fruit tossed beside the receipt, one piece per ingredient */
function FlatLay({ item, first }) {
  const base = first ? 0.35 : 0;
  return (
    <m.div
      key={item.id}
      className="pointer-events-none absolute inset-0 z-30"
      initial="out"
      animate="in"
      exit="out"
    >
      {item.lines.slice(0, SLOTS.length).map((line, i) => {
        const slot = SLOTS[i];
        return (
          <m.div
            key={line.name}
            className="absolute"
            style={{
              left: slot.left,
              top: slot.top,
              width: slot.size,
              height: slot.size,
              marginLeft: `calc(${slot.size} / -2)`,
              marginTop: `calc(${slot.size} / -2)`,
              "--s": slot.size,
            }}
            variants={{
              out: { opacity: 0, y: -60, scale: 0.6, rotate: slot.rot - 40, transition: { duration: 0.3, ease: EASE_IN } },
              in: {
                opacity: 1,
                y: 0,
                scale: 1,
                rotate: slot.rot,
                transition: { type: "spring", stiffness: 90, damping: 11, delay: base + 1.7 + i * 0.12 },
              },
            }}
          >
            <span
              aria-hidden="true"
              className="absolute -bottom-[6%] left-1/2 h-[14%] w-[80%] -translate-x-1/2 rounded-[50%]"
              style={{ background: "radial-gradient(closest-side, rgba(20,51,42,.28), transparent)" }}
            />
            <span className="relative block h-full w-full">
              <FruitGlyph kind={line.kind} src={line.src} />
            </span>
          </m.div>
        );
      })}
    </m.div>
  );
}

/* ---------- the section ---------- */

export default function Ingredients({ scroll = false }) {
  const reduce = useReducedMotion();
  const n = ITEMS.length;
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const tabRefs = useRef([]);
  const indexRef = useRef(0);
  const lockRef = useRef(null);
  const lockTimer = useRef(null);
  const touchX = useRef(null);
  const startedRef = useRef(false);

  const started = useInView(stageRef, { once: true, amount: 0.35 });
  const [index, setIndex] = useState(0);
  const [printed, setPrinted] = useState(0); // counts receipts so only the very first gets the opening beat
  const item = ITEMS[index];
  const uid = useId().replace(/:/g, "");

  // Open on the juice the best sellers last showed (home page mode only)
  useEffect(() => {
    if (scroll) return;
    const apply = (id) => {
      const i = ITEMS.findIndex((x) => x.id === id);
      if (i >= 0 && !startedRef.current) {
        indexRef.current = i;
        setIndex(i);
      }
    };
    apply(document.documentElement.dataset.juiceId);
    const onJuice = (e) => apply(e.detail.id);
    window.addEventListener("juice:change", onJuice);
    return () => window.removeEventListener("juice:change", onJuice);
  }, [scroll]);

  useEffect(() => {
    startedRef.current = started;
  }, [started]);

  useEffect(() => () => clearTimeout(lockTimer.current), []);

  // Tell the next section which juice is selected, so its colour carries across.
  useEffect(() => {
    if (!started) return;
    const it = ITEMS[index];
    document.documentElement.dataset.juiceId = it.id;
    document.documentElement.dataset.juiceDeep = it.deep;
    window.dispatchEvent(
      new CustomEvent("juice:change", { detail: { id: it.id, deep: it.deep, accent: it.accent } })
    );
  }, [index, started]);

  /* ---------- scroll mode: scrolling moves the highlight ---------- */
  const { scrollYProgress } = useScroll({
    target: scroll ? wrapRef : undefined,
    offset: ["start start", "end end"],
  });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (!scroll || lockRef.current != null) return;
    const i = Math.min(n - 1, Math.max(0, Math.floor(v * n)));
    if (i !== indexRef.current) {
      indexRef.current = i;
      setIndex(i);
      setPrinted((c) => c + 1);
    }
  });

  const select = useCallback(
    (i) => {
      if (i === indexRef.current) return;
      indexRef.current = i;
      setIndex(i);
      setPrinted((c) => c + 1);
      if (scroll && wrapRef.current) {
        // Move the page to this juice's place so click and scroll always agree.
        const el = wrapRef.current;
        const top = el.getBoundingClientRect().top + window.scrollY;
        const scrollable = el.offsetHeight - window.innerHeight;
        lockRef.current = i; // ignore the scroll handler while the page glides there
        clearTimeout(lockTimer.current);
        lockTimer.current = setTimeout(() => {
          lockRef.current = null;
        }, 1100);
        window.scrollTo({
          top: top + ((i + 0.5) / n) * scrollable,
          behavior: reduce ? "auto" : "smooth",
        });
      }
    },
    [scroll, n, reduce]
  );

  const onTabKeyDown = (e) => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const next = (indexRef.current + keys[e.key] + n) % n;
    select(next);
    tabRefs.current[next]?.focus();
  };

  const onTouchEnd = (e) => {
    if (scroll || touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) select((indexRef.current + (dx < 0 ? 1 : -1) + n) % n);
  };

  const first = printed === 0;

  const stage = (
    <div
      ref={stageRef}
      className={
        scroll
          ? "sticky top-0 flex h-svh items-center overflow-hidden"
          : "relative flex items-center overflow-hidden py-20 lg:py-28"
      }
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={onTouchEnd}
    >
      <div className="wrap relative grid w-full items-center gap-6 lg:grid-cols-12 lg:gap-8">
        {/* ---------- LEFT: the juice list ---------- */}
        <div className="min-w-0 lg:col-span-7">
          <h2 id={`${uid}-title`} className="font-display text-h1">
            What&apos;s inside
          </h2>
          <p className="mt-3 hidden max-w-[30ch] text-body-lg text-ink-soft lg:block">
            Every juice has its own receipt. Pick one to see what goes into the bottle.
          </p>

          <ul
            role="tablist"
            aria-orientation="vertical"
            aria-label="Juices"
            className="-mx-[var(--gutter)] mt-5 flex gap-2 overflow-x-auto px-[var(--gutter)] pb-1 lg:-mx-5 lg:mt-8 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0"
          >
            {ITEMS.map((it, i) => {
              const active = i === index;
              return (
                <li key={it.id} role="presentation" className="shrink-0 lg:shrink lg:w-full">
                  <button
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`${uid}-tab-${i}`}
                    aria-selected={active}
                    aria-controls={`${uid}-panel`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => select(i)}
                    onKeyDown={onTabKeyDown}
                    className="group relative flex w-full items-center gap-3 rounded-full border-2 px-4 py-2 text-left lg:grid lg:grid-cols-[2.5rem_minmax(0,1fr)_auto] lg:gap-4 lg:rounded-card lg:border-0 lg:px-5 lg:py-4 lg:hover:bg-ink/5"
                    style={{
                      borderColor: active ? it.accent : "rgba(20,51,42,0.2)",
                      background: active ? `${it.accent}22` : undefined,
                      transition: `border-color 500ms ${EASE_CSS}, background-color 500ms ${EASE_CSS}`,
                    }}
                  >
                    {/* 1. the juice number */}
                    <span
                      className="price hidden text-body lg:block"
                      style={{
                        color: active ? it.ink : "var(--color-ink-soft)",
                        transition: `color 500ms ${EASE_CSS}`,
                      }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    {/* 2. the juice name (wraps instead of overflowing) */}
                    <span
                      className="font-display text-body lg:text-[length:clamp(1.75rem,3vw,2.75rem)] lg:leading-[1.05] lg:text-balance"
                      style={{
                        color: active ? it.ink : "var(--color-ink-soft)",
                        transition: `color 500ms ${EASE_CSS}`,
                      }}
                    >
                      {it.name}
                    </span>

                    {/* 3. how many ingredients, as a tidy pill */}
                    <span
                      className="hidden whitespace-nowrap rounded-full px-3 py-1 text-small font-semibold lg:block"
                      style={{
                        background: active ? `${it.accent}33` : "rgba(20,51,42,0.07)",
                        color: active ? it.ink : "var(--color-ink-soft)",
                        transition: `background-color 500ms ${EASE_CSS}, color 500ms ${EASE_CSS}`,
                      }}
                    >
                      <span className="price">{it.lines.length}</span>{" "}
                      {it.lines.length === 1 ? "ingredient" : "ingredients"}
                    </span>

                    {/* underline that draws under the active juice, inside the row padding */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-5 bottom-2 hidden h-[2px] origin-left lg:block"
                      style={{
                        background: it.accent,
                        transform: active ? "scaleX(1)" : "scaleX(0)",
                        transition: `transform 800ms ${EASE_CSS}`,
                      }}
                    />
                  </button>
                </li>
              );
            })}
          </ul>

          <p className="mt-5 hidden text-small text-ink-soft lg:block">
            Allergies or dietary needs? Ask us before you order.
          </p>
          {!scroll && (
            <Link
              href="/ingredients"
              className="mt-4 hidden font-semibold underline decoration-2 underline-offset-[0.4em] hover:decoration-4 lg:inline-block"
            >
              See every ingredient
            </Link>
          )}
        </div>

        {/* ---------- RIGHT: the receipt ---------- */}
        <div
          role="tabpanel"
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-tab-${index}`}
          className="relative mx-auto w-[min(23rem,86vw)] lg:col-span-5 lg:mx-0 lg:justify-self-center"
        >
          {/* fruit tossed beside the paper */}
          <AnimatePresence>{started && <FlatLay key={item.id} item={item} first={first} />}</AnimatePresence>

          {/* paper window: the receipt feeds up out of the printer slot */}
          <div className="relative flex h-[30rem] items-end overflow-hidden lg:h-[37rem]">
            <AnimatePresence mode="wait">
              {started && (
                <m.div
                  key={item.id}
                  className="w-full"
                  style={{ rotate: -1.2, filter: "drop-shadow(0 18px 24px rgba(20,51,42,0.22))" }}
                  initial={{ y: "100%" }}
                  animate={{
                    y: 0,
                    transition: { duration: 1.5, ease: printEase, delay: first ? 0.35 : 0 },
                  }}
                  exit={{
                    y: "-115%",
                    rotate: 5,
                    transition: { duration: 0.5, ease: EASE_IN },
                  }}
                >
                  <Receipt item={item} first={first} />
                </m.div>
              )}
            </AnimatePresence>
          </div>

          {/* the printer */}
          <div
            aria-hidden="true"
            className="relative z-20 -mt-3 h-8 w-[calc(100%+2.5rem)] -translate-x-5 rounded-full bg-ink"
            style={{ boxShadow: "0 14px 24px -10px rgba(20,51,42,.45)" }}
          >
            <span className="absolute inset-x-5 top-1.5 h-1.5 rounded-full bg-black/60" />
            <m.span
              key={item.id}
              className="absolute right-6 top-[0.95rem] size-2 rounded-full"
              style={{ background: item.accent }}
              animate={{ opacity: [1, 0.25, 1] }}
              transition={{ duration: 0.25, repeat: 6 }}
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <section
          id="ingredients"
          aria-labelledby={`${uid}-title`}
          className="relative isolate text-ink"
          style={{ backgroundColor: item.tint, transition: `background-color 800ms ${EASE_CSS}` }}
        >
          {/* the page above is pale: ease into this section's tint */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28"
            style={{ background: "linear-gradient(to bottom, #FBF6F4, transparent)" }}
          />
          {scroll ? (
            <div ref={wrapRef} style={{ height: `calc(100svh + ${(n - 1) * SCROLL_PER_ITEM}svh)` }}>
              {stage}
            </div>
          ) : (
            stage
          )}
        </section>
      </LazyMotion>
    </MotionConfig>
  );
}