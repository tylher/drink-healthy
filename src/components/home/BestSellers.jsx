"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  domAnimation,
  m,
  useInView,
  useReducedMotion,
} from "motion/react";
import { BEST_SELLERS } from "@/data/bestsellers";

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

   CONTINUITY WITH THE HERO
   The section opens on the juice the hero was showing (shared through
   document.documentElement.dataset.heroProduct and the "hero:change" event) and its
   background starts on that juice's `deep` colour, which is where the hero's scroll
   exit ends. The first iris is therefore the same colour as the page, so it reads
   as light blooming from the bottle instead of a new scene.

   HANDOFF TO THE NEXT SECTION
   Every time the juice changes this publishes its dark colour through
   document.documentElement.dataset.juiceDeep and a "juice:change" window event.
   "How ordering works" opens on that colour and fades it into the pale page.

   AUTO-ADVANCE AND CONTROLS
   The carousel moves on by itself every 8 seconds. It stops while the section is
   off screen, while the pointer or keyboard focus is on it, while the browser tab
   is hidden, and with reduced motion. The arrow buttons, the left/right keys and
   swipe all work too, and any change restarts the 8 second count so it never jumps
   straight after someone has chosen. A pause button is always shown, because
   moving content must be stoppable.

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
const AUTOPLAY_MS = 8000; // time on each juice (the shot itself takes about 2.5s)
const IMAGE_SIZES = "(min-width: 1024px) 50vw, 90vw";
const ORIGIN_DESKTOP = "72% 52%"; // where the iris opens (the bottle)
const ORIGIN_MOBILE = "50% 28%";

const pad = (n) => String(n).padStart(2, "0");

/* A highlighted word: accent colour plus a stroke that draws underneath */
function Mark({ children, color, delay }) {
  return (
    <span className="relative whitespace-nowrap font-semibold" style={{ color }}>
      {children}
      <m.span
        aria-hidden="true"
        className="absolute -bottom-[0.1em] left-0 h-[0.12em] w-full origin-left rounded-full"
        style={{ background: color }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1, transition: { duration: 0.8, ease: EASE, delay } }}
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
      )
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
            className="-mx-[0.03em] inline-block overflow-hidden px-[0.03em] pb-[0.18em] pt-[0.04em] align-bottom"
          >
            <m.span
              className="inline-block"
              initial={{ y: "112%" }}
              animate={{
                y: 0,
                transition: { duration: 0.95, ease: EASE, delay: 0.75 + i * 0.035 },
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
  const visible = useInView(frameRef, { amount: 0.3 }); // true only while on screen
  const [index, setIndex] = useState(0);
  const [seq, setSeq] = useState(0);
  const [desktop, setDesktop] = useState(true);
  const [note, setNote] = useState("");
  const [drops, setDrops] = useState([]);
  const [added, setAdded] = useState(null);
  const [playing, setPlaying] = useState(true); // auto-advance on or off
  // Auto-advance pauses while a mouse is over the section or keyboard focus is inside it.
  // Touch taps and mouse clicks on the buttons do not pause it.
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const hold = hovered || focused;
  // Page colour before the first shot. It follows the juice shown in the hero, so the
  // two sections meet on the same colour with no seam. Frozen once the first shot starts.
  const [baseTone, setBaseTone] = useState(items[0].deep);
  const startedRef = useRef(false);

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

  // Continuity with the hero: open on the same juice the hero was showing.
  useEffect(() => {
    startedRef.current = started;
  }, [started]);

  useEffect(() => {
    const apply = (id) => {
      if (startedRef.current) return;
      const i = items.findIndex((x) => x.id === id);
      if (i < 0) return;
      indexRef.current = i;
      setIndex(i);
      setBaseTone(items[i].deep);
    };
    apply(document.documentElement.dataset.heroProduct);
    const onHero = (e) => apply(e.detail.id);
    window.addEventListener("hero:change", onHero);
    return () => window.removeEventListener("hero:change", onHero);
  }, [items]);

  // Tell the next section which juice colour we are on, so it can pick up from there.
  useEffect(() => {
    const deep = items[index].deep;
    document.documentElement.dataset.juiceDeep = deep;
    document.documentElement.dataset.juiceId = items[index].id;
    window.dispatchEvent(
      new CustomEvent("juice:change", {
        detail: { id: items[index].id, deep, accent: items[index].accent },
      })
    );
  }, [index, items]);

  const goTo = useCallback(
    (target, manual) => {
      const now = Date.now();
      if (target === indexRef.current || now < busyUntil.current) return;
      busyUntil.current = now + LOCK_MS;
      indexRef.current = target;
      setIndex(target);
      setSeq((s) => s + 1);
      // Only announce changes a person made. Auto-advance stays silent.
      if (manual) setNote(`Showing ${target + 1} of ${count}: ${items[target].name}`);
    },
    [count, items]
  );

  const step = useCallback(
    (by, manual) => goTo((indexRef.current + by + count) % count, manual),
    [goTo, count]
  );

  // Auto-advance. Depending on `index` restarts the count after every change,
  // including ones made with the buttons, keys or swipe.
  const running = playing && !hold && visible && started && !reduce;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      if (!document.hidden) step(1, false);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [running, index, step]);

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1, true);
    } else if (e.key === "ArrowLeft") {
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

  // Size the name so the longest word always fits its column (vw), and never grows
  // taller than the screen can hold (svh). Long names like "Watermelon" shrink; short
  // ones like "Zing" stay big.
  const longest = Math.max(...item.title.map((w) => w.length));
  const titleVars = {
    "--fs-m": `${Math.min(15, 130 / longest).toFixed(2)}vw`,
    "--fs-d": `${Math.min(9, 60 / longest).toFixed(2)}vw`,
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
        { id, x: fromX - 7, y: fromY - 7, dx: toX - fromX, dy: toY - fromY, color: it.accent },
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
      })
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
          className="on-dark relative isolate overflow-hidden text-pith"
          style={{ backgroundColor: baseTone }}
          onKeyDown={onKeyDown}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onFocus={(e) => setFocused(e.target.matches?.(":focus-visible") ?? false)}
          onBlur={() => setFocused(false)}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={onTouchEnd}
        >
          <div
            ref={frameRef}
            className="relative grid min-h-[44rem] lg:min-h-svh [&>*]:col-start-1 [&>*]:row-start-1"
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
                    transition={{ duration: 1.3, delay: reduce ? 0 : 0.15, ease: EASE }}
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
                  className="wrap relative z-20 grid min-h-[44rem] gap-6 pb-32 pt-20 lg:min-h-svh lg:grid-cols-12 lg:items-stretch lg:gap-8 lg:pb-32 lg:pt-28"
                >
                  {/* Giant outlined index number behind the text */}
                  <m.span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[var(--gutter)] top-[6rem] select-none font-display text-[length:clamp(8rem,22vw,22rem)] leading-none lg:top-[7%]"
                    style={{ color: "transparent", WebkitTextStroke: `1.5px ${item.accent}` }}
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
                  <div className="relative order-1 h-[46svh] min-w-0 lg:order-2 lg:col-span-5 lg:h-auto lg:min-h-[28rem]">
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
                        transition: { duration: 1.4, delay: 0.9, times: [0, 0.35, 1], ease: "easeOut" },
                      }}
                    />
                  </div>

                  {/* TEXT column */}
                  <div className="relative order-2 min-w-0 self-center lg:order-1 lg:col-span-7">
                    <h3
                      aria-label={item.name}
                      className="font-display text-[length:clamp(2.75rem,var(--fs-m),5.5rem)] leading-[0.9] tracking-[-0.03em] lg:text-[length:clamp(3rem,min(var(--fs-d),14svh),8.5rem)]"
                      style={titleVars}
                    >
                      <SplitTitle words={item.title} hl={item.hl} accent={item.accent} />
                    </h3>

                    <m.div
                      initial="out"
                      animate="in"
                      exit="out"
                      variants={{
                        out: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
                        in: { transition: { delayChildren: 1.0, staggerChildren: 0.13 } },
                      }}
                    >
                      <m.p variants={rise} className="mt-6 max-w-[36ch] text-body-lg">
                        {rich(item.description, item.accent, 1.5)}
                      </m.p>

                      <m.ul variants={rise} className="mt-6 flex flex-wrap gap-2" aria-label="Ingredients">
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
                  transition={{ duration: 1.7, times: [0, 0.2, 0.55, 1], ease: "easeInOut" }}
                />
                <m.div
                  key={`bar-bottom-${seq}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-[60] h-[6%] origin-bottom bg-[#0B0507] lg:h-[9%]"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: [0, 1, 1, 0] }}
                  transition={{ duration: 1.7, times: [0, 0.2, 0.55, 1], ease: "easeInOut" }}
                />
              </>
            )}

            {/* ---------- VIEWFINDER FRAME + LABELS ---------- */}
            <div className="pointer-events-none absolute inset-0 z-30 hidden lg:block" aria-hidden="true">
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

            {/* ---------- CONTROLS: pause, previous, next ---------- */}
            <div className="wrap absolute inset-x-0 bottom-8 z-30 flex items-end justify-end gap-6">

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? "Pause auto-advance" : "Play auto-advance"}
                  className="btn btn-ghost size-14 px-0"
                >
                  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                    {playing ? (
                      <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                    ) : (
                      <path d="M8 5.5v13l11-6.5z" />
                    )}
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => step(-1, true)}
                  aria-label="Previous best seller"
                  className="btn btn-ghost size-14 px-0"
                >
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 5l-7 7 7 7" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => step(1, true)}
                  aria-label="Next best seller"
                  className="btn btn-ghost size-14 px-0"
                >
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
              onAnimationEnd={() => setDrops((all) => all.filter((x) => x.id !== d.id))}
            />
          ))}

          {/* Preload every juice image so none pops in mid-shot */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 h-px w-px overflow-hidden opacity-0"
          >
            {items.map((it) => (
              <div key={it.id} className="relative h-px w-px">
                <Image src={it.image.src} alt="" fill sizes={IMAGE_SIZES} loading="eager" />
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