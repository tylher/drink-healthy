"use client";

import { BEST_SELLERS } from "@/data/bestsellers";
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  domAnimation,
  m,
  useInView,
  useReducedMotion,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

/* ---------------------------------------------------------------------------
   BEST SELLERS: a cinematic, one-juice-at-a-time carousel.
   Install:  npm i motion   (shared with the hero)

   THE SHOT (every change, about 2.5 seconds; the first one plays when the
   section scrolls into view)
     0.00s  letterbox bars close from top and bottom, like a shutter
     0.15s  the new juice colour opens as an iris (a circle expanding from the
            bottle), carrying a glow of the juice colour
     0.55s  bars open again; the juice image dollies in (1.25x to 1x) while a
            lens ring draws itself around it
     0.75s  the name builds letter by letter out of a mask
     0.90s  an anamorphic light streak crosses the bottle
     1.00s  description, ingredients and buttons rise in, one after another
     1.50s  highlighted words are underlined with a stroke in the juice colour

   Controls: arrows, the chapter timeline, the keyboard (left/right) and swipe.
   There is no auto-advance, so nothing moves unless the visitor asks it to.

   CART HOOK
   "Add to order" does not know about the cart yet. It does three things:
     1. flies a droplet to the element marked data-cart-target (falls back to
        the top-right corner if there is none),
     2. bumps that element,
     3. dispatches a "cart:add" event on window with
        { id, name, size, price, quantity: 1 } for the cart to listen to.
   --------------------------------------------------------------------------- */

const EASE = [0.22, 1, 0.36, 1];
const EASE_IN = [0.64, 0, 0.78, 0];
const LOCK_MS = 1700; // ignore changes while a shot is playing
const IMAGE_SIZES = "(min-width: 1024px) 50vw, 90vw";
const ORIGIN_DESKTOP = "72% 52%"; // where the iris opens (the bottle)
const ORIGIN_MOBILE = "50% 28%";

const pad = (n) => String(n).padStart(2, "0");

/* A highlighted word: accent colour plus a stroke that draws underneath */
function Mark({ children, color, delay }) {
  return (
    <span
      className="relative whitespace-nowrap font-semibold"
      style={{ color }}
    >
      {children}
      <m.span
        aria-hidden="true"
        className="absolute -bottom-[0.1em] left-0 h-[0.12em] w-full origin-left rounded-full"
        style={{ background: color }}
        initial={{ scaleX: 0 }}
        animate={{
          scaleX: 1,
          transition: { duration: 0.8, ease: EASE, delay },
        }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
      />
    </span>
  );
}

/* Turns "Earthy {beetroot} and ..." into text with <Mark> pieces */
function rich(text, color, baseDelay) {
  return text
    .split(/(\{[^}]+\})/g)
    .filter(Boolean)
    .map((part, i) =>
      part.startsWith("{") ? (
        <Mark key={i} color={color} delay={baseDelay + i * 0.2}>
          {part.slice(1, -1)}
        </Mark>
      ) : (
        <span key={i}>{part}</span>
      ),
    );
}

/* The name, one word per line, built letter by letter out of a mask */
function SplitTitle({ words, hl, accent }) {
  let n = 0;
  return words.map((word, wi) => (
    <span
      key={word}
      aria-hidden="true"
      className="block"
      style={{ color: wi === hl ? accent : undefined }}
    >
      {Array.from(word).map((ch, ci) => {
        const i = n++;
        return (
          <span
            key={ci}
            className="inline-block overflow-hidden pb-[0.18em] pt-[0.04em] align-bottom"
          >
            <m.span
              className="inline-block"
              initial={{ y: "112%" }}
              animate={{
                y: 0,
                transition: {
                  duration: 0.95,
                  ease: EASE,
                  delay: 0.75 + i * 0.035,
                },
              }}
              exit={{
                y: "-112%",
                transition: { duration: 0.45, ease: EASE_IN, delay: i * 0.008 },
              }}
            >
              {ch}
            </m.span>
          </span>
        );
      })}
    </span>
  ));
}

const rise = {
  out: { opacity: 0, y: 24, transition: { duration: 0.35, ease: EASE_IN } },
  in: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

export default function BestSellers({ items = BEST_SELLERS }) {
  const reduce = useReducedMotion();
  const frameRef = useRef(null);
  const indexRef = useRef(0);
  const busyUntil = useRef(0);
  const touchX = useRef(null);
  const addedTimer = useRef(null);
  const dropId = useRef(0);

  const started = useInView(frameRef, { once: true, amount: 0.35 });
  const [index, setIndex] = useState(0);
  const [seq, setSeq] = useState(0);
  const [desktop, setDesktop] = useState(true);
  const [note, setNote] = useState("");
  const [drops, setDrops] = useState([]);
  const [added, setAdded] = useState(null);

  const count = items.length;
  const item = items[index];
  const origin = desktop ? ORIGIN_DESKTOP : ORIGIN_MOBILE;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => () => clearTimeout(addedTimer.current), []);

  const goTo = useCallback(
    (target) => {
      const now = Date.now();
      if (target === indexRef.current || now < busyUntil.current) return;
      busyUntil.current = now + LOCK_MS;
      indexRef.current = target;
      setIndex(target);
      setSeq((s) => s + 1);
      setNote(`Showing ${target + 1} of ${count}: ${items[target].name}`);
    },
    [count, items],
  );

  const step = useCallback(
    (by) => goTo((indexRef.current + by + count) % count),
    [goTo, count],
  );

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  const onTouchEnd = (e) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  };

  /* ---------- Add to order: droplet, cart bump, "cart:add" event ---------- */
  const addToOrder = (it, e) => {
    const b = e.currentTarget.getBoundingClientRect();
    const cartEl = document.querySelector("[data-cart-target]");
    const t = cartEl?.getBoundingClientRect();
    const fromX = b.left + b.width / 2;
    const fromY = b.top + b.height / 2;
    const toX = t ? t.left + t.width / 2 : window.innerWidth - 48;
    const toY = t ? t.top + t.height / 2 : 36;
    const id = ++dropId.current;

    if (!reduce) {
      setDrops((d) => [
        ...d,
        {
          id,
          x: fromX - 7,
          y: fromY - 7,
          dx: toX - fromX,
          dy: toY - fromY,
          color: it.accent,
        },
      ]);
    }
    if (cartEl) {
      cartEl.classList.remove("cart-bump");
      void cartEl.offsetWidth; // restart the animation
      cartEl.classList.add("cart-bump");
    }

    window.dispatchEvent(
      new CustomEvent("cart:add", {
        detail: {
          id: it.id,
          name: it.name,
          size: it.size,
          price: it.priceValue,
          quantity: 1,
        },
      }),
    );

    setAdded(it.id);
    setNote(`${it.name} added to your order`);
    clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(null), 1800);
  };

  const irisFrom = `circle(0% at ${origin})`;
  const irisTo = `circle(150% at ${origin})`;

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <section
          id="best-sellers"
          role="region"
          aria-roledescription="carousel"
          aria-label="Best sellers"
          className="on-dark relative isolate overflow-hidden bg-[#0E0709] text-pith"
          onKeyDown={onKeyDown}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={onTouchEnd}
        >
          <div
            ref={frameRef}
            className="relative grid min-h-[44rem] lg:h-svh [&>*]:col-start-1 [&>*]:row-start-1"
          >
            {/* ---------- BACKGROUND: the iris ---------- */}
            <div className="absolute inset-0 isolate z-0" aria-hidden="true">
              <AnimatePresence>
                {started && (
                  <m.div
                    key={`bg-${item.id}`}
                    className="absolute inset-0 overflow-hidden"
                    style={{ background: item.deep, zIndex: seq }}
                    initial={{ clipPath: reduce ? irisTo : irisFrom }}
                    animate={{ clipPath: irisTo }}
                    exit={{ opacity: 0.999, transition: { duration: 1.9 } }}
                    transition={{
                      duration: 1.3,
                      delay: reduce ? 0 : 0.15,
                      ease: EASE,
                    }}
                  >
                    {/* the light behind the bottle, in the juice colour */}
                    <div
                      className="absolute inset-0 opacity-60"
                      style={{
                        background: `radial-gradient(48% 62% at ${origin}, ${item.glow} 0%, transparent 100%)`,
                      }}
                    />
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            {/* ---------- SLIDE CONTENT (one at a time, stacked in one grid cell) ---------- */}
            <AnimatePresence>
              {started && (
                <m.div
                  key={item.id}
                  className="wrap relative z-20 grid min-h-[44rem] gap-6 pb-32 pt-20 lg:h-full lg:grid-cols-12 lg:items-stretch lg:pb-32 lg:pt-28"
                >
                  {/* Giant outlined index number behind the text */}
                  <m.span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[var(--gutter)] top-[6rem] select-none font-display text-[length:clamp(8rem,22vw,22rem)] leading-none lg:top-[7%]"
                    style={{
                      color: "transparent",
                      WebkitTextStroke: `1.5px ${item.accent}`,
                    }}
                    initial={{ opacity: 0, y: 40 }}
                    animate={{
                      opacity: 0.35,
                      y: 0,
                      transition: { duration: 1.4, ease: EASE, delay: 0.6 },
                    }}
                    exit={{ opacity: 0, transition: { duration: 0.3 } }}
                  >
                    {pad(index + 1)}
                  </m.span>

                  {/* IMAGE column (first on mobile) */}
                  <div className="relative order-1 h-[46svh] lg:order-2 lg:col-span-6 lg:h-full">
                    {/* viewfinder lens ring that draws itself */}
                    <svg
                      viewBox="0 0 100 100"
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-1/2 aspect-square h-[94%] -translate-x-1/2 -translate-y-1/2 -rotate-90 overflow-visible"
                    >
                      <m.circle
                        cx="50"
                        cy="50"
                        r="49"
                        fill="none"
                        stroke={item.accent}
                        strokeOpacity="0.55"
                        strokeWidth="0.35"
                        initial={{ pathLength: 0 }}
                        animate={{
                          pathLength: 1,
                          transition: { duration: 1.8, ease: EASE, delay: 0.7 },
                        }}
                        exit={{ opacity: 0, transition: { duration: 0.3 } }}
                      />
                    </svg>

                    {/* the juice, dollying in */}
                    <m.div
                      className="absolute inset-0"
                      initial={{ scale: 1.25, y: "5%", opacity: 0 }}
                      animate={{
                        scale: 1,
                        y: 0,
                        opacity: 1,
                        transition: { duration: 1.9, ease: EASE, delay: 0.55 },
                      }}
                      exit={{
                        scale: 1.06,
                        opacity: 0,
                        transition: { duration: 0.45, ease: EASE_IN },
                      }}
                    >
                      <Image
                        src={item.image.src}
                        alt={item.image.alt}
                        fill
                        priority={index === 0}
                        sizes={IMAGE_SIZES}
                        className="object-contain"
                      />
                    </m.div>

                    {/* anamorphic light streak across the bottle */}
                    <m.div
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-[8%] -right-[8%] top-[52%] h-[2px]"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${item.accent}, #ffffff, ${item.accent}, transparent)`,
                      }}
                      initial={{ scaleX: 0, opacity: 0 }}
                      animate={{
                        scaleX: [0, 1, 1],
                        opacity: [0, 1, 0],
                        transition: {
                          duration: 1.4,
                          delay: 0.9,
                          times: [0, 0.35, 1],
                          ease: "easeOut",
                        },
                      }}
                    />
                  </div>

                  {/* TEXT column */}
                  <div className="relative order-2 self-center lg:order-1 lg:col-span-6">
                    <h3
                      aria-label={item.name}
                      className="font-display text-[length:clamp(3.25rem,9vw,8.5rem)] leading-[0.9] tracking-[-0.03em]"
                    >
                      <SplitTitle
                        words={item.title}
                        hl={item.hl}
                        accent={item.accent}
                      />
                    </h3>

                    <m.div
                      initial="out"
                      animate="in"
                      exit="out"
                      variants={{
                        out: {
                          transition: {
                            staggerChildren: 0.04,
                            staggerDirection: -1,
                          },
                        },
                        in: {
                          transition: {
                            delayChildren: 1.0,
                            staggerChildren: 0.13,
                          },
                        },
                      }}
                    >
                      <m.p
                        variants={rise}
                        className="mt-6 max-w-[36ch] text-body-lg"
                      >
                        {rich(item.description, item.accent, 1.5)}
                      </m.p>

                      <m.ul
                        variants={rise}
                        className="mt-6 flex flex-wrap gap-2"
                        aria-label="Ingredients"
                      >
                        {item.ingredients.map((ing) => (
                          <li
                            key={ing}
                            className="rounded-full border border-pith/30 px-3 py-1 text-small"
                          >
                            {ing}
                          </li>
                        ))}
                        <li className="rounded-full border border-pith/30 px-3 py-1 text-small">
                          {item.size}
                        </li>
                      </m.ul>

                      <m.div
                        variants={rise}
                        className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4"
                      >
                        <button
                          type="button"
                          onClick={(e) => addToOrder(item, e)}
                          className="btn h-14 px-7"
                          style={{
                            background: item.accent,
                            color: item.deep,
                            "--btn-fill": "#FBF6F4",
                          }}
                        >
                          {added === item.id ? (
                            <span>Added to your order</span>
                          ) : (
                            <>
                              <span>Add to order</span>
                              <span className="price" aria-hidden="true">
                                {item.price}
                              </span>
                            </>
                          )}
                        </button>
                        <Link
                          href="/events"
                          className="font-semibold underline decoration-2 underline-offset-[0.4em] hover:decoration-4"
                        >
                          Plan an event with this
                        </Link>
                      </m.div>
                      <p className="sr-only">Price {item.price}</p>
                    </m.div>
                  </div>
                </m.div>
              )}
            </AnimatePresence>

            {/* ---------- LETTERBOX BARS (the shutter) ---------- */}
            {started && !reduce && (
              <>
                <m.div
                  key={`bar-top-${seq}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-[60] h-[6%] origin-top bg-[#0B0507] lg:h-[9%]"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: [0, 1, 1, 0] }}
                  transition={{
                    duration: 1.7,
                    times: [0, 0.2, 0.55, 1],
                    ease: "easeInOut",
                  }}
                />
                <m.div
                  key={`bar-bottom-${seq}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-[60] h-[6%] origin-bottom bg-[#0B0507] lg:h-[9%]"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: [0, 1, 1, 0] }}
                  transition={{
                    duration: 1.7,
                    times: [0, 0.2, 0.55, 1],
                    ease: "easeInOut",
                  }}
                />
              </>
            )}

            {/* ---------- VIEWFINDER FRAME + LABELS ---------- */}
            <div
              className="pointer-events-none absolute inset-0 z-30 hidden lg:block"
              aria-hidden="true"
            >
              <span className="absolute left-5 top-5 size-6 border-l-2 border-t-2 border-pith/40" />
              <span className="absolute right-5 top-5 size-6 border-r-2 border-t-2 border-pith/40" />
              <span className="absolute bottom-5 left-5 size-6 border-b-2 border-l-2 border-pith/40" />
              <span className="absolute bottom-5 right-5 size-6 border-b-2 border-r-2 border-pith/40" />
            </div>

            <div className="wrap pointer-events-none absolute inset-x-0 top-7 z-30 flex items-start justify-between">
              <h2 className="font-display text-h3">Best sellers</h2>
              <p className="price text-small" aria-hidden="true">
                {pad(index + 1)} / {pad(count)}
              </p>
            </div>

            {/* ---------- CONTROLS: chapter timeline + arrows ---------- */}
            <div className="wrap absolute inset-x-0 bottom-8 z-30 flex items-end gap-6">
              <nav aria-label="Choose a best seller" className="flex-1">
                <ol className="flex gap-2 lg:gap-3">
                  {items.map((it, i) => {
                    const active = i === index;
                    return (
                      <li key={it.id} className="flex-1">
                        <button
                          type="button"
                          onClick={() => goTo(i)}
                          aria-current={active ? "true" : undefined}
                          aria-label={`${i + 1} of ${count}: ${it.name}`}
                          className="group block w-full py-2 text-left"
                        >
                          <span className="block h-[3px] w-full overflow-hidden rounded-full bg-pith/25">
                            <span
                              className="block h-full origin-left rounded-full"
                              style={{
                                background: it.accent,
                                transform: active ? "scaleX(1)" : "scaleX(0)",
                                transition:
                                  "transform 1200ms cubic-bezier(0.22, 1, 0.36, 1)",
                              }}
                            />
                          </span>
                          <span
                            className={`price mt-2 hidden text-small lg:block ${
                              active ? "text-pith" : "text-pith/70"
                            }`}
                            aria-hidden="true"
                          >
                            {pad(i + 1)} {it.name}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous best seller"
                  className="btn btn-ghost size-14 px-0"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M15 5l-7 7 7 7" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next best seller"
                  className="btn btn-ghost size-14 px-0"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Droplets for "Add to order" */}
          {drops.map((d) => (
            <span
              key={d.id}
              aria-hidden="true"
              className="droplet drop-fly"
              style={{
                left: d.x,
                top: d.y,
                background: d.color,
                "--dx": `${d.dx}px`,
                "--dy": `${d.dy}px`,
              }}
              onAnimationEnd={() =>
                setDrops((all) => all.filter((x) => x.id !== d.id))
              }
            />
          ))}

          {/* Preload every juice image so none pops in mid-shot */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 h-px w-px overflow-hidden opacity-0"
          >
            {items.map((it) => (
              <div key={it.id} className="relative h-px w-px">
                <Image
                  src={it.image.src}
                  alt=""
                  fill
                  sizes={IMAGE_SIZES}
                  loading="eager"
                />
              </div>
            ))}
          </div>

          <p className="sr-only" aria-live="polite">
            {note}
          </p>
        </section>
      </LazyMotion>
    </MotionConfig>
  );
}
