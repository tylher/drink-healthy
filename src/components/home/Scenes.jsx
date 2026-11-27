"use client";

import Image from "next/image";
import { m } from "motion/react";

/* ---------------------------------------------------------------------------
   Five small illustrated scenes (320 x 220), one per step, plus the brand mark.

   Each scene plays when its step is reached: `on` goes false to true as the road
   fills past the step, and back to false if the visitor scrolls up again, so the
   scene resets and replays. Everything is built from simple SVG shapes in the
   brand palette. They stand in for custom illustrations: to swap one for real
   artwork, replace the matching component and keep the `on` prop.

   LOGO: BrandMark and Logo (at the bottom of this file) draw the logo as vectors,
   redrawn from the printed menu. If the client sends the original, put a transparent
   PNG or SVG of the icon in /public/brand/ and set LOGO_SRC below to its path
   (for example "/brand/logo-mark.svg").
   --------------------------------------------------------------------------- */

export const LOGO_SRC = null;

const EASE = [0.22, 1, 0.36, 1];
const INK = "#14332A";
const PITH = "#FBF6F4";

// SVG transform origins (transform-box: fill-box makes them relative to each shape)
const CENTER = { transformBox: "fill-box", transformOrigin: "center" };
const BASE = { transformBox: "fill-box", transformOrigin: "bottom center" };
const LEFT = { transformBox: "fill-box", transformOrigin: "left center" };
const TOP = { transformBox: "fill-box", transformOrigin: "top center" };

const spring = (delay = 0) => ({ type: "spring", stiffness: 260, damping: 16, delay });
const pop = (delay = 0) => ({
  off: { scale: 0, opacity: 0 },
  on: { scale: 1, opacity: 1, transition: spring(delay) },
});
const draw = (delay = 0, duration = 0.5) => ({
  off: { pathLength: 0, opacity: 0 },
  on: { pathLength: 1, opacity: 1, transition: { duration, delay, ease: EASE } },
});

function Root({ on, label, children }) {
  return (
    <m.svg
      viewBox="0 0 320 220"
      className="h-full w-full"
      role="img"
      aria-label={label}
      initial="off"
      animate={on ? "on" : "off"}
    >
      {children}
    </m.svg>
  );
}

function MiniBottle({ color, cap = INK }) {
  return (
    <>
      <rect x="-20" y="-66" width="40" height="66" rx="12" fill={color} />
      <rect x="-9" y="-88" width="18" height="26" rx="5" fill={color} />
      <rect x="-10" y="-97" width="20" height="11" rx="4" fill={cap} />
      <rect x="-13" y="-50" width="26" height="26" rx="6" fill={PITH} />
      <rect x="-15" y="-60" width="4" height="40" rx="2" fill="#fff" opacity=".35" />
    </>
  );
}

/* ---------- 1. Pick your juices ---------- */
export function ScenePick({ on, accent }) {
  return (
    <Root on={on} label="Juice bottles on a shelf, one lifted and added to a cart">
      <line x1="28" y1="172" x2="292" y2="172" stroke={INK} strokeOpacity=".25" strokeWidth="6" strokeLinecap="round" />

      <g transform="translate(90 172)">
        <m.g
          style={BASE}
          variants={{
            off: { y: 0, rotate: 0 },
            on: { y: -26, rotate: -7, transition: { duration: 0.8, ease: EASE, delay: 0.2 } },
          }}
        >
          <MiniBottle color="#8A1F45" />
        </m.g>
      </g>
      <g transform="translate(160 172)">
        <MiniBottle color="#3E7D3A" />
      </g>
      <g transform="translate(230 172)">
        <MiniBottle color="#E8761A" />
      </g>

      {/* the "+" bubble above the lifted bottle */}
      <m.g style={CENTER} variants={pop(0.7)}>
        <circle cx="124" cy="46" r="15" fill={accent} />
        <path d="M124 38v16M116 46h16" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
      </m.g>

      {/* cart with a count badge */}
      <g transform="translate(262 54)">
        <path d="M-20 -12h7l5 22h24l6-16h-30" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="-3" cy="20" r="3.2" fill={INK} />
        <circle cx="15" cy="20" r="3.2" fill={INK} />
        <m.g style={CENTER} variants={pop(0.95)}>
          <circle cx="18" cy="-14" r="9" fill={accent} />
          <text x="18" y="-10" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">
            1
          </text>
        </m.g>
      </g>
    </Root>
  );
}

/* ---------- 2. Choose when it arrives ---------- */
export function SceneTime({ on, accent }) {
  const dots = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      dots.push(<circle key={`${r}${c}`} cx={62 + c * 28} cy={94 + r * 26} r="5" fill={INK} opacity=".22" />);
    }
  }
  const chips = [
    { y: 112, label: "Morning" },
    { y: 140, label: "Afternoon", picked: true },
    { y: 168, label: "Evening" },
  ];
  return (
    <Root on={on} label="A calendar with a date picked and a delivery time slot chosen">
      {/* calendar */}
      <rect x="36" y="36" width="142" height="142" rx="14" fill="#fff" stroke={INK} strokeOpacity=".15" />
      <path d="M36 50a14 14 0 0 1 14-14h114a14 14 0 0 1 14 14v18H36z" fill={accent} />
      <rect x="64" y="26" width="6" height="20" rx="3" fill={INK} />
      <rect x="144" y="26" width="6" height="20" rx="3" fill={INK} />
      {dots}
      <m.circle cx="118" cy="120" r="13" fill={accent} style={CENTER} variants={pop(0.3)} />
      <m.path d="M112 120l5 5 9-10" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" variants={draw(0.55, 0.35)} />

      {/* clock */}
      <circle cx="244" cy="62" r="30" fill="#fff" stroke={INK} strokeOpacity=".15" strokeWidth="2" />
      <line x1="244" y1="62" x2="244" y2="46" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <m.g style={{ transformOrigin: "244px 62px" }} variants={{ off: { rotate: 0 }, on: { rotate: 200, transition: { duration: 1, ease: EASE, delay: 0.3 } } }}>
        <line x1="244" y1="62" x2="244" y2="40" stroke={accent} strokeWidth="3" strokeLinecap="round" />
      </m.g>
      <circle cx="244" cy="62" r="3.5" fill={INK} />

      {/* time slots */}
      {chips.map((c) => (
        <g key={c.label}>
          <rect x="200" y={c.y} width="88" height="22" rx="11" fill="#fff" stroke={INK} strokeOpacity=".15" />
          {c.picked && (
            <m.rect x="200" y={c.y} width="88" height="22" rx="11" fill={accent} style={LEFT} variants={{ off: { scaleX: 0 }, on: { scaleX: 1, transition: { duration: 0.6, ease: EASE, delay: 0.6 } } }} />
          )}
          <text x="244" y={c.y + 15} textAnchor="middle" fontSize="11" fontWeight="600" fill={INK}>
            {c.label}
          </text>
          {c.picked && (
            <m.text x="244" y={c.y + 15} textAnchor="middle" fontSize="11" fontWeight="600" fill="#fff" variants={{ off: { opacity: 0 }, on: { opacity: 1, transition: { delay: 0.95 } } }}>
              {c.label}
            </m.text>
          )}
        </g>
      ))}
    </Root>
  );
}

/* ---------- 3. Pay securely ---------- */
export function ScenePay({ on, accent }) {
  return (
    <Root on={on} label="A bank card paying on a phone, with a green confirmation tick">
      {/* phone */}
      <rect x="196" y="20" width="92" height="180" rx="18" fill={INK} />
      <rect x="203" y="34" width="78" height="152" rx="10" fill={PITH} />
      <rect x="228" y="26" width="28" height="4" rx="2" fill="#fff" opacity=".3" />
      <text x="242" y="58" textAnchor="middle" fontSize="9" fill={INK} opacity=".6">
        Total
      </text>
      <text x="242" y="78" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>
        ₦7,000
      </text>
      <m.g style={CENTER} variants={pop(1.25)}>
        <circle cx="242" cy="114" r="22" fill={accent} />
        <m.path d="M231 114l8 8 15-16" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" variants={draw(1.45, 0.4)} />
      </m.g>
      <m.g style={CENTER} variants={{ off: { scale: 1 }, on: { scale: [1, 0.92, 1], transition: { duration: 0.35, delay: 1 } } }}>
        <rect x="211" y="150" width="62" height="24" rx="12" fill={accent} />
        <text x="242" y="166" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">
          Pay
        </text>
      </m.g>

      {/* card sliding in */}
      <m.g style={CENTER} variants={{ off: { x: -70, opacity: 0, rotate: -12 }, on: { x: 0, opacity: 1, rotate: -8, transition: { duration: 0.9, ease: EASE } } }}>
        <rect x="30" y="92" width="124" height="80" rx="12" fill={accent} />
        <rect x="30" y="108" width="124" height="14" fill={INK} opacity=".8" />
        <rect x="42" y="134" width="22" height="16" rx="3" fill="#F2D27A" />
        <rect x="42" y="158" width="52" height="5" rx="2.5" fill="#fff" opacity=".6" />
      </m.g>

      {/* padlock badge */}
      <m.g style={CENTER} variants={pop(0.6)}>
        <circle cx="62" cy="62" r="16" fill="#fff" stroke={accent} strokeWidth="2" />
        <rect x="55" y="62" width="14" height="10" rx="2" fill={accent} />
        <path d="M58 62v-4a4 4 0 0 1 8 0v4" fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
      </m.g>
    </Root>
  );
}

/* ---------- 4. We make it fresh ---------- */
export function SceneFresh({ on, accent }) {
  const fruits = [
    { cx: 142, color: "#E8761A", r: 11, d: 0 },
    { cx: 160, color: "#8A1F45", r: 10, d: 0.25 },
    { cx: 178, color: "#B3261E", r: 10, d: 0.5 },
  ];
  return (
    <Root on={on} label="Fruit dropping into a juicer and juice filling a bottle">
      {/* juicer */}
      <path d="M122 32h76l-18 24h-40z" fill={INK} opacity=".85" />
      <rect x="124" y="56" width="72" height="38" rx="10" fill={INK} />
      <rect x="154" y="94" width="12" height="8" fill={INK} />
      <m.rect x="134" y="22" width="52" height="8" rx="4" fill={accent} variants={{ off: { y: 0 }, on: { y: [0, 14, 0, 14, 0], transition: { duration: 1.6, delay: 0.5 } } }} />

      {/* fruit falling into the funnel */}
      {fruits.map((f) => (
        <m.circle key={f.cx} cx={f.cx} cy="12" r={f.r} fill={f.color} variants={{ off: { y: 0, opacity: 0 }, on: { y: [0, 14, 34], opacity: [0, 1, 0], transition: { duration: 1, delay: f.d, times: [0, 0.4, 1] } } }} />
      ))}

      {/* juice stream */}
      <m.rect x="157" y="102" width="6" height="34" rx="3" fill={accent} style={TOP} variants={{ off: { scaleY: 0, opacity: 1 }, on: { scaleY: [0, 1, 1, 1], opacity: [1, 1, 1, 0], transition: { duration: 2.2, delay: 0.9, times: [0, 0.18, 0.8, 1] } } }} />

      {/* bottle that fills (no cap while filling) */}
      <g transform="translate(160 216)">
        <rect x="-9" y="-88" width="18" height="26" rx="5" fill="#fff" opacity=".75" />
        <rect x="-20" y="-66" width="40" height="66" rx="12" fill="#fff" opacity=".75" stroke={INK} strokeOpacity=".2" />
        <clipPath id="fresh-fill">
          <rect x="-20" y="-66" width="40" height="66" rx="12" />
        </clipPath>
        <g clipPath="url(#fresh-fill)">
          <m.rect x="-20" y="-66" width="40" height="66" fill={accent} style={BASE} variants={{ off: { scaleY: 0 }, on: { scaleY: 0.85, transition: { duration: 1.4, delay: 1.1, ease: EASE } } }} />
        </g>
        <rect x="-13" y="-50" width="26" height="26" rx="6" fill={PITH} />
      </g>
    </Root>
  );
}

/* ---------- 5. It arrives at your door ---------- */
export function SceneDeliver({ on, accent }) {
  return (
    <Root on={on} label="A delivery rider arriving at a house with a location pin">
      {/* road */}
      <line x1="10" y1="186" x2="310" y2="186" stroke={INK} strokeOpacity=".25" strokeWidth="6" strokeLinecap="round" />
      <line x1="10" y1="186" x2="310" y2="186" stroke={PITH} strokeWidth="2" strokeDasharray="10 14" />

      {/* house */}
      <rect x="226" y="106" width="70" height="80" rx="4" fill="#fff" stroke={INK} strokeOpacity=".15" />
      <polygon points="218,110 261,72 304,110" fill={accent} />
      <rect x="250" y="140" width="22" height="46" rx="4" fill={INK} />
      <rect x="234" y="120" width="12" height="12" rx="2" fill={accent} opacity=".35" />

      {/* location pin */}
      <m.g variants={{ off: { y: -30, opacity: 0 }, on: { y: [-30, 0, -8, 0], opacity: 1, transition: { duration: 0.9, delay: 1.5 } } }}>
        <path d="M261 62c-9-10-16-17-16-25a16 16 0 0 1 32 0c0 8-7 15-16 25z" fill={accent} />
        <path d="M254 38l5 5 9-10" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </m.g>

      {/* scooter + rider */}
      <g transform="translate(78 186)">
        <m.g variants={{ off: { x: -170 }, on: { x: 0, transition: { type: "spring", stiffness: 70, damping: 14, delay: 0.2 } } }}>
          <rect x="-22" y="-62" width="28" height="26" rx="4" fill={accent} />
          <rect x="-12" y="-56" width="8" height="14" rx="2" fill="#fff" opacity=".85" />
          <rect x="8" y="-42" width="24" height="8" rx="4" fill={INK} />
          <rect x="14" y="-66" width="20" height="26" rx="8" fill={accent} />
          <circle cx="24" cy="-76" r="9" fill="#D9A66B" />
          <path d="M30 -58l16 14" stroke={accent} strokeWidth="5" strokeLinecap="round" />
          <path d="M44 -34l4 -16" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M0 -11L20 -11L30 -34L44 -34L52 -11" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="0" cy="-11" r="11" fill={INK} />
          <circle cx="0" cy="-11" r="4" fill={PITH} />
          <circle cx="52" cy="-11" r="11" fill={INK} />
          <circle cx="52" cy="-11" r="4" fill={PITH} />
        </m.g>
      </g>
    </Root>
  );
}

export const SCENES = {
  pick: ScenePick,
  time: SceneTime,
  pay: ScenePay,
  fresh: SceneFresh,
  deliver: SceneDeliver,
};

/* ---------------------------------------------------------------------------
   THE LOGO, redrawn as vectors from the printed menu.
   BrandMark = the beetroot with the splash, the leaf and the "DH" (used on the road,
   the cursor companion, the receipt and the event ticket).
   Logo      = the mark plus the "Drink Healthy" wordmark, for headers, footers and
               anywhere the name should appear (tone="light" for dark backgrounds).
   The lettering is outlined, so nothing depends on a font. This is a faithful redraw
   made from a photo of the menu: swap in the original vector when the client sends
   it (set LOGO_SRC at the top of this file, or replace these shapes).
   Matching standalone files are in /public/brand (logo.svg, logo-light.svg,
   logo-mark.svg) and app/icon.svg is the favicon.
   --------------------------------------------------------------------------- */

const DH = "M234.6 332Q259.1 332 270.9 349.4Q282.8 366.9 282.8 399.4Q282.8 420.7 277 436.6Q271.1 452.5 260.1 461.2Q249 470 233.5 470Q231.6 470 228.5 469.8Q225.3 469.6 221.9 469.5Q218.5 469.4 215.7 469.4Q210.1 469.4 204.7 469.5Q199.2 469.6 196 470V466.1Q199.7 465.7 201.6 464.5Q203.5 463.4 204.1 459.9Q204.8 456.4 204.8 449.3V352.7Q204.8 345.4 204.1 342Q203.5 338.6 201.6 337.4Q199.7 336.1 196 335.9V332Q199.2 332.2 204.7 332.5Q210.1 332.8 215.5 332.6Q219.8 332.4 225.3 332.2Q230.9 332 234.6 332ZM235.4 335.5Q229.9 335.5 228.2 338.8Q226.5 342.1 226.5 352.3V449.7Q226.5 459.9 228.3 463.2Q230 466.5 235.5 466.5Q244.7 466.5 250.1 458.8Q255.5 451.1 257.8 436.3Q260.2 421.5 260.2 400.2Q260.2 378.4 257.7 364.1Q255.1 349.7 249.7 342.6Q244.2 335.5 235.4 335.5ZM344.7 470V466.1Q348.4 465.7 350.3 464.5Q352.1 463.4 352.8 459.9Q353.5 456.4 353.5 449.3V352.7Q353.5 345.4 352.8 342Q352.1 338.6 350.3 337.4Q348.4 336.1 344.7 335.9V332Q348.2 332.2 353.7 332.4Q359.2 332.6 364.8 332.6Q370.7 332.6 375.8 332.4Q380.9 332.2 384 332V335.9Q380.3 336.1 378.4 337.4Q376.4 338.6 375.8 342Q375.2 345.4 375.2 352.7V449.3Q375.2 456.4 375.9 459.9Q376.5 463.4 378.4 464.5Q380.3 465.7 384 466.1V470Q380.9 469.6 375.8 469.5Q370.7 469.4 364.8 469.4Q359.2 469.4 353.7 469.5Q348.2 469.6 344.7 470ZM293.5 470V466.1Q297.2 465.7 299.1 464.5Q300.9 463.4 301.6 459.9Q302.3 456.4 302.3 449.3V352.7Q302.3 345.4 301.6 342Q300.9 338.6 299.1 337.4Q297.2 336.1 293.5 335.9V332Q296.7 332.2 302.1 332.4Q307.5 332.6 313.7 332.6Q319 332.6 324.2 332.4Q329.4 332.2 332.8 332V335.9Q329.1 336.1 327.1 337.4Q325.2 338.6 324.6 342Q324 345.4 324 352.7V449.3Q324 456.4 324.7 459.9Q325.3 463.4 327.2 464.5Q329.1 465.7 332.8 466.1V470Q329.4 469.6 324.2 469.5Q319 469.4 313.7 469.4Q307.5 469.4 302.1 469.5Q296.7 469.6 293.5 470ZM315 402.6V398.7H362.5V402.6Z";
const WORD_DRINK = "M536.4 263Q553.3 263 566 270.1Q578.7 277.3 585.8 290.6Q592.9 303.9 592.9 322.3Q592.9 341.2 586.5 354.6Q580 368 568.2 375Q556.4 382 540.3 382H493.1Q491 382 491 379.6V374.9Q491 372.5 493.1 372.5H494.1Q498.7 372.5 501.1 368.5Q503.5 364.5 503.5 357.4V287.6Q503.5 272.5 493.2 272.5H493.1Q491 272.5 491 270.1V265.4Q491 263 493.1 263ZM525.9 358.2Q525.9 364.4 527.7 368Q529.5 371.7 536.3 371.7Q553 371.7 562.3 359.9Q571.6 348.2 571.6 322.3Q571.6 299.3 562 285.9Q552.4 272.5 532.5 272.5H525.9ZM628.9 319.3Q632.7 310.1 639.5 305.4Q646.2 300.6 653.7 300.6Q660.3 300.6 664.9 304.7Q669.6 308.9 669.6 316.9Q669.6 320.4 669 323.1Q668.4 325.8 665.9 327.1L652.7 333.1Q651.8 333.4 651.4 333.4Q650.2 333.4 650.2 332Q650.2 331.5 650.4 330.6Q651.3 328.4 651.5 326.3Q651.7 324.2 651.7 322.7Q651.7 318.4 649.8 316.4Q647.9 314.4 645.1 314.4Q641.9 314.4 639 316.6Q636.2 318.9 634.1 322Q632 325.2 631 328.2V357.4Q631 363.8 633.6 368.1Q636.1 372.5 641.3 372.5H641.6Q643.7 372.5 643.7 374.9V379.6Q643.7 382 641.6 382H600.7Q598.6 382 598.6 379.6V374.9Q598.6 372.5 600.7 372.5H600.9Q606.1 372.5 608.7 368.1Q611.2 363.8 611.2 357.4V337.4Q611.2 333.1 610.7 329.2Q610.2 325.2 608.5 322.4Q606.8 319.6 602.9 319.2Q601.2 319 601.2 317.1V311.7Q601.2 310.1 603.3 309.6Q613.3 307.9 620.8 304.1Q628.4 300.3 631 298.1Q631.5 297.7 631.7 297.7H632Q632.3 297.7 632.3 298.1Q632.3 298.2 631.9 300.4Q631.6 302.7 631.1 306.1Q630.6 309.5 630 313.1Q629.3 316.6 628.9 319.3ZM714.1 372.5Q716.2 372.5 716.2 374.9V379.6Q716.2 382 713.8 382H674.1Q671.7 382 671.7 379.6V374.9Q671.7 372.5 673.8 372.5H674.1Q679.3 372.5 681.7 368.1Q684.2 363.8 684.2 357.4V340.6Q684.2 336.9 683.7 333.3Q683.2 329.6 681.5 326.9Q679.8 324.2 675.9 323.8Q674.2 323.6 674.2 321.7V316.3Q674.2 315.4 674.8 315Q675.3 314.6 676.3 314.2Q687.4 310.1 693.4 305.8Q699.4 301.4 702.2 298.1Q702.5 297.7 702.7 297.7H703.2Q703.4 297.7 703.4 298.1V357.2Q703.4 363.6 706 368Q708.5 372.5 713.7 372.5ZM694 264.6Q697.7 264.6 701.2 268.6Q704.7 272.5 704.7 276.5Q704.7 280.5 701.2 284.4Q697.7 288.4 694 288.4Q690.6 288.4 687 284.4Q683.5 280.6 683.5 276.5Q683.5 272.5 687 268.6Q690.5 264.6 694 264.6ZM798.3 330.3V357.4Q798.3 366.1 800.8 369.3Q803.3 372.5 807.3 372.5H808.5Q810.6 372.5 810.6 374.9V379.6Q810.6 382 808.5 382H771.1Q769 382 769 379.6V374.9Q769 372.5 771.1 372.5H772Q775 372.5 776.8 369.3Q778.7 366.1 778.7 357.4V330.3Q778.7 322.7 776.5 318.6Q774.4 314.6 768.5 314.6Q765 314.6 761.5 316.5Q758 318.5 755.3 321.6Q752.6 324.7 751.4 328.2V357.4Q751.4 363.8 753.8 368.1Q756.3 372.5 760.4 372.5H760.7Q762.8 372.5 762.8 374.9V379.6Q762.8 382 760.7 382H721.2Q719 382 719 379.6V374.9Q719 372.5 721.2 372.5H721.4Q726.6 372.5 729.2 368.1Q731.7 363.8 731.7 357.4V337.4Q731.7 333.1 731.2 329.2Q730.7 325.2 729 322.4Q727.2 319.6 723.3 319.2Q721.7 319 721.7 317.1V311.7Q721.7 310.1 723.7 309.6Q733.8 307.9 741 304.3Q748.3 300.6 751.1 298.4Q751.8 297.7 752.2 297.7H752.4Q752.6 297.7 752.6 298.1Q752.6 298.4 752.5 299.3L750.1 318.9Q752.1 315.2 755.3 311Q758.5 306.8 763.3 303.7Q768.1 300.6 774.4 300.6Q782 300.6 786.8 303.1Q791.6 305.7 794 310Q796.5 314.2 797.4 319.5Q798.3 324.7 798.3 330.3ZM897.2 372.5Q899 372.5 899 374.9V379.6Q899 382 896.9 382H862.4Q860.3 382 860.3 379.6V374.7Q860.3 372.5 862.2 372.5H864.3Q865.7 372.5 866.9 371.8Q868.1 371.2 868.1 370.1Q868.1 369 866.9 367.7L848.4 345L845.4 348V357.4Q845.4 363.6 845.9 366.8Q846.4 370.1 848 371.3Q849.7 372.5 853 372.5Q855.1 372.5 855.1 374.9V379.6Q855.1 382 853 382H815.5Q813.4 382 813.4 379.6V374.9Q813.4 372.5 815.5 372.5Q820.7 372.5 823.2 368.1Q825.8 363.8 825.8 357.4V297.9Q825.8 293.6 825.3 289.7Q824.8 285.7 823 282.9Q821.3 280.1 817.3 279.7Q815.8 279.5 815.8 277.6V272.2Q815.8 271.3 816.3 270.9Q816.8 270.5 817.7 270.1Q829 266 835.2 261.9Q841.4 257.8 844.2 255.4Q844.6 255.1 844.9 255.1H845.2Q845.4 255.1 845.4 255.4V334.1L862.6 316.5Q863.7 315.2 863.7 314.2Q863.7 312.2 860.9 312.2H856.7Q854.9 312.2 854.9 309.8V305Q854.9 302.7 857 302.7H888.2Q890.3 302.7 890.3 305V309.8Q890.3 312.2 888.5 312.2H886.8Q882.7 312.2 879.5 314.6Q876.4 316.9 870.9 322.5L860.1 333.4L890.1 367.6Q892.5 370.3 893.9 371.4Q895.3 372.5 896.8 372.5Z";
const WORD_HEALTHY = "M570.7 483.2Q570.7 488.3 572.4 491.8Q574.1 495.3 578.5 495.3H579.2Q581 495.3 581 497.2V501.1Q581 503 579.2 503H543.3Q541.6 503 541.6 501.1V497.2Q541.6 495.3 543.3 495.3H544Q548.5 495.3 550.2 491.8Q552 488.3 552 483.2V458.8H512V483.2Q512 488.3 513.7 491.8Q515.5 495.3 519.9 495.3H520.6Q522.4 495.3 522.4 497.2V501.1Q522.4 503 520.6 503H484.8Q483 503 483 501.1V497.2Q483 495.3 484.8 495.3H485.5Q489.9 495.3 491.6 491.8Q493.3 488.3 493.3 483.2V426.8Q493.3 421.7 491.6 418.2Q489.9 414.7 485.5 414.7H484.8Q483 414.7 483 412.8V408.9Q483 407 484.8 407H520.6Q522.4 407 522.4 408.9V412.8Q522.4 414.7 520.6 414.7H519.9Q515.5 414.7 513.7 418.2Q512 421.7 512 426.8V448.7H552V426.8Q552 421.7 550.2 418.2Q548.5 414.7 544 414.7H543.3Q541.6 414.7 541.6 412.8V408.9Q541.6 407 543.3 407H579.2Q581 407 581 408.9V412.8Q581 414.7 579.2 414.7H578.5Q574.1 414.7 572.4 418.2Q570.7 421.7 570.7 426.8ZM603.8 480.1Q605.7 485.5 610.1 489.7Q614.5 493.9 621.3 493.9Q625 493.9 629.1 491.6Q633.2 489.3 636.3 484.4Q636.6 483.8 637.2 483.8Q637.8 483.8 638.4 484.2Q639.1 484.6 641.9 486.4Q642.3 486.7 642.3 487.4Q642.3 488.3 641.6 489.6Q638.4 496.2 632.8 500.4Q627.1 504.7 618.1 504.7Q608.4 504.7 601.4 499.9Q594.4 495.2 590.6 487.4Q586.8 479.6 586.8 470.4Q586.8 461.5 589.2 455.2Q591.6 448.9 595.6 445Q599.6 441 604.5 439.2Q609.5 437.3 614.6 437.3Q620.5 437.3 624.9 439.8Q629.4 442.3 632.5 446.2Q635.6 450 637.1 454.3Q638.7 458.6 638.7 462.3Q638.7 463.3 637.7 463.8ZM621.2 461.8Q621.2 455.6 618.5 451.7Q615.8 447.7 611.7 447.7Q606.9 447.7 604.1 451.9Q601.3 456 601.3 462.3Q601.3 464.2 601.5 467Q601.7 469.8 602.4 472.2ZM704.6 479.3Q704.6 483.9 705.9 487.6Q707.2 491.2 711.5 491.9Q712.9 492 712.9 493.5V497.8Q712.9 499.5 711.2 499.5Q705.5 499.5 701.7 500.2Q697.9 501 695.1 502Q692.4 503.1 689.7 504.4Q689.2 504.7 688.9 504.7H688.5Q688.3 504.7 688.3 504.2Q688.3 503.6 688.5 501.7Q688.7 499.7 689 497.2Q689.3 494.7 689.6 492.9Q689 494.6 687.1 497.4Q685.1 500.2 681.4 502.4Q677.8 504.7 671.8 504.7Q667.8 504.7 663.3 502.9Q658.8 501.1 654.8 497.1Q650.9 493.1 648.4 486.7Q645.8 480.2 645.8 470.9Q645.8 459 649.8 451.6Q653.7 444.2 659.9 440.8Q666.2 437.3 673.2 437.3Q678.9 437.3 683.7 439.3Q688.5 441.2 692.1 444.8Q695.2 443.4 697.3 442.1Q699.5 440.9 701 439.6Q701.6 439.1 702.3 438.6Q702.9 438.1 703.7 437.6Q704.1 437.3 704.3 437.3H704.4Q704.6 437.3 704.6 437.6ZM688.3 459.2Q687.9 456.7 686.6 453.5Q685.2 450.4 682.6 448.2Q679.9 445.9 675.3 445.9Q669.7 445.9 666.5 448.9Q663.4 451.9 662.2 456.7Q660.9 461.4 660.9 466.8Q660.9 479.1 665.4 486.2Q669.9 493.4 677.1 493.4Q681.3 493.4 683.7 491.4Q686.1 489.4 687.1 487.4Q688.2 485.3 688.3 485ZM750.6 495.3Q752.3 495.3 752.3 497.2V501.1Q752.3 503 750.4 503H717.3Q715.3 503 715.3 501.1V497.2Q715.3 495.3 717 495.3H717.3Q721.6 495.3 723.6 491.8Q725.7 488.3 725.7 483.2V435.2Q725.7 431.6 725.3 428.4Q724.9 425.2 723.5 422.9Q722.1 420.7 718.8 420.3Q717.4 420.2 717.4 418.6V414.3Q717.4 413.5 717.9 413.3Q718.3 413 719.1 412.6Q727.4 409.3 732.4 406.4Q737.4 403.5 740.7 400.9Q740.9 400.6 741.1 400.6H741.5Q741.7 400.6 741.7 400.9V483Q741.7 488.2 743.8 491.7Q745.9 495.3 750.2 495.3ZM799.3 493.8Q799.7 494.3 799.7 494.9Q799.7 495.7 798.8 496.3L795.2 498.8Q792.1 501 787.6 502.8Q783.2 504.7 778.8 504.7Q775.3 504.7 772.2 502.9Q769.1 501.1 767.2 496.8Q765.3 492.5 765.3 485V461.3Q765.3 457.8 765 454.4Q764.6 451 762.8 448.9Q761 446.7 756.8 446.7Q755 446.7 755 444.8V440.9Q755 439 756.8 439H765.3V430.4Q765.3 428.8 766.4 428.1Q768.9 426.6 773.2 423.8Q777.4 421.1 780.6 417.5Q780.9 417.2 781.2 417.2H781.5Q781.7 417.2 781.7 417.6V439H797.4Q799.1 439 799.1 440.9V446.4Q799.1 448.3 797.4 448.3H781.7V485Q781.7 489.9 783.1 491.8Q784.5 493.7 786.6 493.7Q788.6 493.7 790.8 492.4Q793 491.2 794.9 489.9Q795.7 489.4 796.2 489.4Q796.9 489.4 797.5 490.5ZM876.4 495.3Q878.1 495.3 878.1 497.2V501.1Q878.1 503 876.4 503H844.6Q842.8 503 842.8 501.1V497.2Q842.8 495.3 844.6 495.3H844.9Q848.2 495.3 849.6 491.8Q851 488.3 851 483.2V461.3Q851 454.9 849.5 451.7Q848 448.6 842.6 448.6Q838.3 448.6 834.1 451.4Q830 454.2 828.3 458.3V483.2Q828.3 488.3 830.5 491.8Q832.7 495.3 837 495.3H837.2Q839 495.3 839 497.2V501.1Q839 503 837.2 503H803.2Q801.4 503 801.4 501.1V497.2Q801.4 495.3 803.2 495.3H803.4Q807.8 495.3 809.9 491.8Q812 488.3 812 483.2V435.2Q812 431.7 811.6 428.5Q811.1 425.3 809.7 423.1Q808.3 420.8 805.1 420.4Q803.7 420.3 803.7 418.8V414.4Q803.7 413.7 804.1 413.3Q804.5 413 805.3 412.8Q810.8 410.7 816.5 407.9Q822.1 405.1 827.3 400.9Q827.6 400.6 827.9 400.6H828Q828.2 400.6 828.2 400.9V450Q829.3 447.7 831.8 444.8Q834.3 441.8 838.3 439.6Q842.2 437.3 847.6 437.3Q853.1 437.3 857.6 439.3Q862.1 441.2 864.8 446Q867.5 450.8 867.5 459.5V483.2Q867.5 488.3 869.6 491.8Q871.7 495.3 876 495.3ZM943.2 439Q945 439 945 440.9V444.8Q945 446.7 943.2 446.7H941.6Q939.7 446.7 938.3 448.3Q936.9 449.9 934.8 454.6L900.9 529.4Q900.2 531 898.6 530.3L892.6 526.9Q891 526.2 891.7 524.4L904.8 493.7L887.6 454.7Q885.5 450 884.3 448.3Q883.2 446.7 880.8 446.7H880.6Q878.8 446.7 878.8 444.8V440.9Q878.8 439 880.6 439H907.6Q909.3 439 909.3 440.9V444.8Q909.3 446.7 907.6 446.7H907.4Q903.6 446.7 903.6 450Q903.6 451.7 904.4 453.9Q905.3 456.2 906.3 458.7L914.1 477.4L922.6 458.5Q923.8 455.8 924.7 453.4Q925.5 451 925.5 449.4Q925.5 446.7 922.8 446.7H920.7Q918.9 446.7 918.9 444.8V440.9Q918.9 439 920.7 439Z";
const CROWN = "M232 292C240 262 250 245 262 238C270 230 282 220 290 212C296 226 304 236 312 244C322 252 330 268 338 292Z";
const DROPS = ["M300 68C322 92 322 130 300 152C278 130 278 92 300 68Z", "M190 125C200 112 222 112 236 130C250 148 262 170 268 192C238 188 204 160 190 125Z", "M196 212C205 198 232 200 250 224C232 236 205 232 196 212Z"];
const LEAF_SHAPE = "M322 245C322 175 372 125 450 112C448 190 400 245 322 245Z";
const VEIN = "M336 232C362 192 402 152 440 122";

const TONES = {
  dark: { red: "#8A1F45", leaf: "#2F602E", vein: "#C9DFC6", letters: "#FBF6F4", word: "#1E4A3A" },
  light: { red: "#E0709A", leaf: "#9BD67F", vein: "#14332A", letters: "#26060F", word: "#FBF6F4" },
};

function MarkShapes({ tone = "dark" }) {
  const c = TONES[tone] ?? TONES.dark;
  return (
    <>
      <g fill={c.red}>
        <circle cx="288" cy="420" r="148" />
        <path d={CROWN} />
        <ellipse cx="284" cy="562" rx="11" ry="9" />
        {DROPS.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <path d={LEAF_SHAPE} fill={c.leaf} />
      <path d={VEIN} fill="none" stroke={c.vein} strokeWidth="7" strokeLinecap="round" />
      <path d={DH} fill={c.letters} />
    </>
  );
}

export function BrandMark({ className = "size-10", tone = "dark" }) {
  if (LOGO_SRC) {
    return (
      <span className={`relative block ${className}`}>
        <Image src={LOGO_SRC} alt="" fill sizes="64px" className="object-contain" />
      </span>
    );
  }
  return (
    <svg viewBox="130 60 330 515" className={className} aria-hidden="true" focusable="false">
      <MarkShapes tone={tone} />
    </svg>
  );
}

export function Logo({ className = "h-12 w-auto", tone = "dark", title = "Drink Healthy" }) {
  const c = TONES[tone] ?? TONES.dark;
  return (
    <svg viewBox="120 52 850 530" className={className} role="img" aria-label={title}>
      <MarkShapes tone={tone} />
      <g fill={c.word} stroke={c.word} strokeWidth="6" strokeLinejoin="miter" strokeMiterlimit="2.5">
        <path d={WORD_DRINK} />
        <path d={WORD_HEALTHY} />
      </g>
    </svg>
  );
}