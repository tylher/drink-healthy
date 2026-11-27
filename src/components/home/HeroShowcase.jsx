"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  domAnimation,
  m,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { PRODUCTS } from "@/data/products";
import { BEST_SELLERS } from "@/data/bestsellers";
import { Bottle, FruitGlyph, PreloadImages } from "./Artwork";

/* ---------------------------------------------------------------------------
   Install:  npm i motion
   Uses LazyMotion + the `m` components to keep the bundle small.

   1) PRODUCT CHANGE (about 2 seconds)
     0.00s  fruits burst outward and fade, old headline words roll up and out
     0.00s  a dark band of "deep" colour rises from the bottom
     0.14s  the product colour rises behind it with a wavy surface
     0.55s  the bottle tips slightly while the old juice drains
     0.80s  new juice fills the bottle, new words roll up into place
     1.00s  new fruits fly in on springs, one after another, then float
   Text and button colours switch at 0.7s, while the liquid passes behind them.

   2) THE EXIT: a scene change into the best sellers (scroll-driven)
   The hero is pinned for about 70% of a screen of extra scrolling while:
     0%-30%   text, words and fruit fade away (the fruit drifts outward)
     20%-78%  the hero colour deepens into the dark tone of the juice on screen,
              the same tone the best sellers section starts on, so there is no seam
     0%-80%   the bottle glides and grows toward where the best sellers image sits
     50%-78%  a title card ("Best sellers") fades up in the dark
     82%-100% the bottle fades out, as the best sellers shot opens on the SAME juice
   The juice on screen is shared with the best sellers section through
   document.documentElement.dataset.heroProduct and a "hero:change" window event.
   --------------------------------------------------------------------------- */

const EASE = [0.22, 1, 0.36, 1];
const EASE_IN = [0.64, 0, 0.78, 0];
const EASE_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";
const COLOR_DELAY = "700ms";
const AUTOPLAY_MS = 7000;
const LOCK_MS = 1500; // ignore changes while a transition is running

// Width : height of the bottle box. Set this to match your real bottle photos
// (for example "1 / 3" for a tall slim bottle) so they fill the box without gaps.
const BOTTLE_RATIO = "200 / 520";

// Fruit positions on small screens (the desktop layout uses lx / ly from data)
const MOBILE_SLOTS = [
  { x: "18%", y: "46%" },
  { x: "84%", y: "40%" },
  { x: "16%", y: "74%" },
  { x: "86%", y: "78%" },
];

const colorFade = (extra = "") =>
  `color 500ms ${EASE_CSS} ${COLOR_DELAY}${extra ? `, ${extra}` : ""}`;

// 0 to 1 progress of `v` between a and b
const t = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));

const fruitVariants = {
  out: (f) => ({
    opacity: 0,
    scale: 0.45,
    rotate: f.rot + (f.lx < 50 ? -50 : 50),
    x: `${(f.lx - 50) * 0.8}vw`,
    y: `${(f.ly - 55) * 0.5}vh`,
    transition: { duration: 0.55, ease: EASE_IN },
  }),
  in: (f) => ({
    opacity: 1,
    scale: 1,
    rotate: f.rot,
    x: "0vw",
    y: "0vh",
    transition: { type: "spring", stiffness: 80, damping: 12 },
  }),
};

const bottleVariants = {
  hidden: { y: "10%", opacity: 0 },
  enter: { y: 0, opacity: 1, transition: { delay: 0.9, duration: 1.1, ease: EASE } },
  // Two identical "tip" variants so the animation re-triggers on every change
  tipA: {
    rotate: [0, -6, 0],
    y: [0, -14, 0],
    transition: { duration: 1.3, ease: "easeInOut" },
  },
  tipB: {
    rotate: [0, -6, 0],
    y: [0, -14, 0],
    transition: { duration: 1.3, ease: "easeInOut" },
  },
};

/* One giant word. Old word rolls up and out, new word rolls up from below,
   both inside a mask so the letters appear to come out of a surface.
   `fade` is a scroll-driven opacity (motion value) used by the exit. */
function Word({ product, seq, part, fade, className = "" }) {
  const first = seq === 0;
  return (
    <m.div
      aria-hidden="true"
      style={{ opacity: fade }}
      // The font size lives on THIS element so the em-based padding below is measured
      // against the giant text. (On the inner span, 1em was only the 16px body size,
      // so the mask clipped the tops, the descenders and the side edges of the letters.)
      // The padding gives the letters room inside the mask; the negative margins cancel
      // it out so the words stay exactly where they were positioned.
      className={`absolute grid overflow-hidden font-display text-[length:clamp(3.5rem,15vw,6rem)] leading-[0.85] tracking-[-0.03em] lg:text-[length:clamp(5rem,9.5vw,10rem)] -mx-[0.12em] -mt-[0.14em] -mb-[0.3em] px-[0.12em] pb-[0.3em] pt-[0.14em] [&>*]:col-start-1 [&>*]:row-start-1 ${className}`}
    >
      <AnimatePresence initial>
        <m.span
          key={product.id}
          className="block whitespace-nowrap"
          style={{ color: product.fg }}
          initial={{ y: "112%" }}
          animate={{
            y: 0,
            transition: {
              duration: 1.1,
              ease: EASE,
              delay: (first ? 1.15 : 0.8) + part * 0.1,
            },
          }}
          exit={{ y: "-125%", transition: { duration: 0.6, ease: EASE_IN } }}
        >
          {product.words[part]}
        </m.span>
      </AnimatePresence>
    </m.div>
  );
}

export default function HeroShowcase() {
  const reduce = useReducedMotion();
  const wrapRef = useRef(null);
  const rootRef = useRef(null);
  const indexRef = useRef(0);
  const busyUntil = useRef(0);
  const touchX = useRef(null);
  const reduceRef = useRef(false);
  const desktopRef = useRef(true);
  const exitingRef = useRef(false);

  const [index, setIndex] = useState(0);
  const [seq, setSeq] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [hold, setHold] = useState(false); // pointer or focus is on the hero
  const [note, setNote] = useState(""); // screen-reader announcement
  const [uiHidden, setUiHidden] = useState(false); // controls are faded out by the exit

  const product = PRODUCTS[index];
  const count = PRODUCTS.length;
  const first = seq === 0;
  const running = autoplay && !hold && !reduce;

  // The matching best seller gives us the exit colour and the title card accent
  const next = BEST_SELLERS.find((b) => b.id === product.id);
  const tone = next?.deep ?? "#0E0709";
  const toneAccent = next?.accent ?? "#FBF6F4";

  /* ---------- scroll-driven exit ---------- */
  const { scrollYProgress: p } = useScroll({
    target: wrapRef,
    offset: ["start start", "end end"],
  });
  // Functions read refs at call time, so they stay correct if the viewport
  // size or the reduced-motion setting changes after first render.
  const live = (fn, neutral) => (v) => (reduceRef.current ? neutral : fn(v));

  const uiOpacity = useTransform(p, live((v) => 1 - t(v, 0.04, 0.26), 1));
  const wordsOpacity = useTransform(p, live((v) => 1 - t(v, 0.04, 0.3), 1));
  const fruitOpacity = useTransform(p, live((v) => 1 - t(v, 0.03, 0.3), 1));
  const fruitScale = useTransform(p, live((v) => 1 + 0.25 * t(v, 0, 0.3), 1));
  const overlayOpacity = useTransform(p, live((v) => t(v, 0.2, 0.78), 0));
  const bottleX = useTransform(
    p,
    live((v) => `${(desktopRef.current ? 22 : 0) * t(v, 0, 0.8)}vw`, "0vw")
  );
  const bottleY = useTransform(
    p,
    live((v) => `${-(desktopRef.current ? 6 : 20) * t(v, 0, 0.8)}vh`, "0vh")
  );
  const bottleScale = useTransform(p, live((v) => 1 + 0.18 * t(v, 0, 0.8), 1));
  const bottleOpacity = useTransform(p, live((v) => 1 - t(v, 0.82, 1), 1));
  const cardOpacity = useTransform(p, live((v) => t(v, 0.5, 0.78), 0));
  const cardY = useTransform(p, live((v) => `${(1 - t(v, 0.5, 0.78)) * 40}px`, "0px"));

  useMotionValueEvent(p, "change", (v) => {
    exitingRef.current = !reduceRef.current && v > 0.06;
    setUiHidden(!reduceRef.current && v > 0.27);
  });

  useEffect(() => {
    reduceRef.current = !!reduce;
  }, [reduce]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      desktopRef.current = mq.matches;
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  /* ---------- share the juice on screen with the best sellers section ---------- */
  const publish = useCallback((id) => {
    document.documentElement.dataset.heroProduct = id;
    window.dispatchEvent(new CustomEvent("hero:change", { detail: { id } }));
  }, []);

  useEffect(() => {
    publish(PRODUCTS[0].id);
  }, [publish]);

  /* ---------- changing product ---------- */
  const goTo = useCallback(
    (target, manual) => {
      const now = Date.now();
      if (target === indexRef.current || now < busyUntil.current) return;
      busyUntil.current = now + LOCK_MS;
      indexRef.current = target;
      setIndex(target);
      setSeq((s) => s + 1);
      publish(PRODUCTS[target].id);
      if (manual) {
        setAutoplay(false); // a person chose, so stop auto-advancing
        setNote(`Showing ${PRODUCTS[target].label}`);
      }
    },
    [publish]
  );

  const step = useCallback(
    (by, manual) => goTo((indexRef.current + by + count) % count, manual),
    [goTo, count]
  );

  // Start auto-advance after mount (never with reduced motion)
  useEffect(() => {
    if (!reduce) setAutoplay(true);
  }, [reduce]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      // never swap the juice while the hero is handing over to the next section
      if (!document.hidden && !exitingRef.current) step(1, false);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [running, step]);

  // Pointer parallax for the fruit: sets --px / --py (-0.5 to 0.5) on the hero
  useEffect(() => {
    const el = rootRef.current;
    if (!el || reduce) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    const move = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        el.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
    };
    const leave = () => {
      el.style.setProperty("--px", "0");
      el.style.setProperty("--py", "0");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [reduce]);

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      step(1, true);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      step(-1, true);
    }
  };

  const onTouchEnd = (e) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1, true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        {/* The wrapper is taller than the screen: the hero stays pinned while
            you scroll through the extra height, and that scroll drives the exit.
            With reduced motion there is no pinning and no scroll-driven change. */}
        <div ref={wrapRef} className={reduce ? "relative" : "relative h-[170svh]"}>
          <section
            ref={rootRef}
            aria-label="Featured juices"
            className={`${
              reduce ? "relative" : "sticky top-0"
            } isolate h-svh min-h-[40rem] overflow-hidden bg-pith`}
            onMouseEnter={() => setHold(true)}
            onMouseLeave={() => setHold(false)}
            onFocus={() => setHold(true)}
            onBlur={() => setHold(false)}
            onTouchStart={(e) => {
              touchX.current = e.touches[0].clientX;
            }}
            onTouchEnd={onTouchEnd}
          >
            {/* ---------- 1. LIQUID LAYERS (the transition) ---------- */}
            <div className="absolute inset-0 isolate z-0" aria-hidden="true">
              <AnimatePresence>
                <m.div
                  key={`deep-${product.id}`}
                  className="liquid"
                  style={{ background: product.deep, zIndex: seq * 2 }}
                  initial={{ y: "112%" }}
                  animate={{ y: 0 }}
                  exit={{ opacity: 0.999, transition: { duration: 1.6 } }}
                  transition={{ duration: 1.25, ease: EASE }}
                />
                <m.div
                  key={`main-${product.id}`}
                  className="liquid"
                  style={{ background: product.bg, zIndex: seq * 2 + 1 }}
                  initial={{ y: "112%" }}
                  animate={{ y: 0 }}
                  exit={{ opacity: 0.999, transition: { duration: 1.6 } }}
                  transition={{ duration: 1.25, delay: 0.14, ease: EASE }}
                />
              </AnimatePresence>

              {/* The exit: the colour deepens into the next section's tone.
                  It sits above the liquids but below all content. */}
              <m.div
                className="absolute inset-0"
                style={{
                  background: tone,
                  opacity: overlayOpacity,
                  zIndex: 1000000,
                  transition: "background-color 600ms ease",
                }}
              />
              {reduce && (
                // With reduced motion: a soft static seam instead of the scroll-driven fade
                <div
                  className="absolute inset-x-0 bottom-0 h-1/3"
                  style={{ background: `linear-gradient(to bottom, transparent, ${tone})`, zIndex: 1000001 }}
                />
              )}
            </div>

            {/* ---------- 2. CONTENT ---------- */}
            <div className="absolute inset-0 z-10">
              {/* Giant words: one left of the bottle, one right of it, at different heights */}
              <Word
                product={product}
                seq={seq}
                part={0}
                fade={wordsOpacity}
                className="left-[var(--gutter)] top-[22%] lg:top-[30%]"
              />
              <Word
                product={product}
                seq={seq}
                part={1}
                fade={wordsOpacity}
                className="right-[var(--gutter)] top-[56%] justify-items-end text-right lg:top-[52%]"
              />

              {/* Fruit */}
              <div className="pointer-events-none absolute inset-0">
                <AnimatePresence initial>
                  <m.div
                    key={product.id}
                    className="absolute inset-0"
                    initial="out"
                    animate="in"
                    exit="out"
                    variants={{
                      out: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
                      in: {
                        transition: {
                          delayChildren: first ? 1.35 : 1.0,
                          staggerChildren: 0.1,
                        },
                      },
                    }}
                  >
                    {product.fruits.map((f, i) => {
                      const slot = MOBILE_SLOTS[i % MOBILE_SLOTS.length];
                      return (
                        <m.div
                          key={f.name}
                          custom={f}
                          variants={fruitVariants}
                          className="absolute left-[var(--mx)] top-[var(--my)] ml-[calc(var(--sm)_/_-2)] mt-[calc(var(--sm)_/_-2)] h-[var(--sm)] w-[var(--sm)] lg:left-[var(--lx)] lg:top-[var(--ly)] lg:ml-[calc(var(--lg)_/_-2)] lg:mt-[calc(var(--lg)_/_-2)] lg:h-[var(--lg)] lg:w-[var(--lg)]"
                          style={{
                            "--sm": `${f.s * 2.2}vw`,
                            "--lg": `min(${f.s}vw, 11rem)`,
                            "--mx": slot.x,
                            "--my": slot.y,
                            "--lx": `${f.lx}%`,
                            "--ly": `${f.ly}%`,
                            zIndex: f.z,
                          }}
                        >
                          {/* idle float + pointer parallax + scroll exit (fade and drift outward) */}
                          <m.div
                            className="relative h-full w-full"
                            style={{
                              translate: `calc(var(--px, 0) * ${f.d}px * -1) calc(var(--py, 0) * ${f.d}px * -1)`,
                              transition: `translate 700ms ${EASE_CSS}`,
                              opacity: fruitOpacity,
                              scale: fruitScale,
                            }}
                            animate={reduce ? undefined : { y: [0, -10, 0], rotate: [0, 4, 0] }}
                            transition={{
                              duration: 5 + i * 0.8,
                              repeat: Infinity,
                              ease: "easeInOut",
                              delay: i * 0.3,
                            }}
                          >
                            <FruitGlyph kind={f.kind} src={f.src} />
                          </m.div>
                        </m.div>
                      );
                    })}
                  </m.div>
                </AnimatePresence>
              </div>

              {/* Bottle. The outer layer is the scroll exit: it glides and grows toward
                  where the best sellers image sits, then fades as that shot opens. */}
              <div
                className="absolute bottom-[22%] left-1/2 z-20 h-[min(50svh,30rem)] -translate-x-1/2 lg:bottom-[5%] lg:h-[min(74dvh,46rem)]"
                style={{ aspectRatio: BOTTLE_RATIO }}
              >
                <m.div
                  className="h-full w-full"
                  style={{
                    x: bottleX,
                    y: bottleY,
                    scale: bottleScale,
                    opacity: bottleOpacity,
                    transformOrigin: "50% 60%",
                  }}
                >
                  <m.div
                    className="h-full w-full origin-bottom"
                    variants={bottleVariants}
                    initial="hidden"
                    animate={seq === 0 ? "enter" : seq % 2 ? "tipA" : "tipB"}
                  >
                    <Bottle product={product} seq={seq} />
                  </m.div>
                </m.div>
              </div>

              {/* Title card: appears in the dark just before the best sellers open */}
              <m.div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[12%] left-[var(--gutter)] z-20"
                style={{ opacity: cardOpacity, y: cardY }}
              >
                <p className="font-display text-[length:clamp(2.75rem,7vw,6rem)] leading-[0.95] tracking-[-0.03em] text-pith">
                  Best <span style={{ color: toneAccent }}>sellers</span>
                </p>
              </m.div>

              {/* Everything the visitor reads or clicks. Fades out as they scroll. */}
              <m.div
                className={`pointer-events-none absolute inset-0 z-30 ${uiHidden ? "invisible" : ""}`}
                style={{ opacity: uiOpacity }}
              >
                {/* Small H1, top left. It is the quietest thing on the page on purpose. */}
                <div
                  className="pointer-events-auto absolute left-[var(--gutter)] top-[5.5rem] max-w-[18rem]"
                  style={{ color: product.fg, transition: colorFade() }}
                >
                  <h1 className="font-display text-h3">Fresh juice, made in Lagos.</h1>
                  <p className="mt-2 text-small">Home and event orders available.</p>
                  <Link
                    href="/events"
                    className="mt-3 inline-block font-semibold underline decoration-2 underline-offset-[0.4em] lg:hidden"
                  >
                    Plan an event
                  </Link>
                </div>

                {/* Description, bottom left (desktop) */}
                <div
                  className="pointer-events-auto absolute bottom-[8%] left-[var(--gutter)] hidden w-[min(22rem,24vw)] lg:block"
                  style={{ color: product.fg, transition: colorFade() }}
                >
                  <div className="grid [&>*]:col-start-1 [&>*]:row-start-1">
                    <AnimatePresence initial>
                      <m.div
                        key={product.id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          transition: { duration: 0.7, ease: EASE, delay: first ? 1.7 : 1.0 },
                        }}
                        exit={{ opacity: 0, transition: { duration: 0.3 } }}
                      >
                        <h2 className="font-display text-h3">{product.label}</h2>
                        <p className="mt-2 text-body-lg">{product.blurb}</p>
                        <p className="mt-3 text-small">
                          {product.ingredients.join(", ")}. {product.size}.
                        </p>
                      </m.div>
                    </AnimatePresence>
                  </div>
                  <Link
                    href="/events"
                    className="mt-6 inline-block font-semibold underline decoration-2 underline-offset-[0.4em] hover:decoration-4"
                  >
                    Plan an event
                  </Link>
                </div>

                {/* Order button: a circle on desktop, a full-width bar on mobile */}
                <m.div
                  className="pointer-events-auto absolute inset-x-[var(--gutter)] bottom-6 lg:inset-x-auto lg:bottom-[6%] lg:left-[calc(50%+9vw)]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.6, duration: 0.6 }}
                >
                  <Link
                    href={`/menu?juice=${product.id}`}
                    className="btn h-14 w-full gap-3 lg:h-[9.5rem] lg:w-[9.5rem] lg:flex-col lg:gap-1 lg:px-0"
                    style={{
                      background: product.cta.bg,
                      color: product.cta.fg,
                      "--btn-fill": product.cta.fill,
                      transition: `background-color 500ms ${EASE_CSS} ${COLOR_DELAY}, color 500ms ${EASE_CSS} ${COLOR_DELAY}, transform 180ms var(--ease-press)`,
                    }}
                  >
                    <span>Order now</span>
                    <span className="price text-small">{product.price}</span>
                  </Link>
                </m.div>

                {/* Product switcher */}
                <m.div
                  role="group"
                  aria-label="Choose a juice"
                  onKeyDown={onKeyDown}
                  className="pointer-events-auto absolute inset-x-0 bottom-[6.5rem] flex items-center justify-center gap-4 lg:inset-x-auto lg:bottom-[8%] lg:right-[var(--gutter)] lg:justify-end"
                  style={{ color: product.fg, transition: colorFade() }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.6, duration: 0.6 }}
                >
                  {PRODUCTS.map((pr, i) => {
                    const active = i === index;
                    return (
                      <button
                        key={pr.id}
                        type="button"
                        aria-label={pr.label}
                        aria-pressed={active}
                        onClick={() => goTo(i, true)}
                        className="relative grid size-14 place-items-center rounded-full ease-pour transition-transform duration-[420ms] hover:scale-105"
                        style={{ background: pr.bg }}
                      >
                        <span className="relative block size-8">
                          <FruitGlyph kind={pr.fruits[0].kind} src={pr.fruits[0].src} />
                        </span>
                        {active && (
                          <svg
                            viewBox="0 0 72 72"
                            className="pointer-events-none absolute -inset-2 -rotate-90"
                            aria-hidden="true"
                          >
                            <m.circle
                              key={`${index}-${running}`}
                              cx="36"
                              cy="36"
                              r="34"
                              fill="none"
                              stroke={product.fg}
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              initial={{ pathLength: running ? 0 : 1 }}
                              animate={{ pathLength: 1 }}
                              transition={
                                running
                                  ? { duration: AUTOPLAY_MS / 1000, ease: "linear" }
                                  : { duration: 0 }
                              }
                            />
                          </svg>
                        )}
                      </button>
                    );
                  })}

                  <p className="price ml-1 text-small" aria-hidden="true">
                    {index + 1} / {count}
                  </p>

                  <button
                    type="button"
                    onClick={() => setAutoplay((a) => !a)}
                    aria-label={autoplay ? "Pause slideshow" : "Play slideshow"}
                    className="grid size-10 place-items-center rounded-full"
                  >
                    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                      {autoplay ? (
                        <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                      ) : (
                        <path d="M8 5.5v13l11-6.5z" />
                      )}
                    </svg>
                  </button>
                </m.div>
              </m.div>
            </div>

            <PreloadImages products={PRODUCTS} />

            {/* Screen-reader text */}
            <p className="sr-only" aria-live="polite">
              {note}
            </p>
            <p className="sr-only lg:hidden">
              {product.label}. {product.blurb} {product.price}.
            </p>
          </section>
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}