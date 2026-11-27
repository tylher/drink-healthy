"use client";

import { m } from "motion/react";

/* ---------------------------------------------------------------------------
   Four small illustrated scenes (240 x 160), one per booking step, drawn for the
   dark event cards. Each plays when `on` becomes true (the card scrolls into
   view) and resets if it goes false. `accent` is the card's colour.
   To swap one for real artwork, replace the matching component and keep `on`.
   --------------------------------------------------------------------------- */

const EASE = [0.22, 1, 0.36, 1];
const INK = "#14332A";
const PITH = "#FBF6F4";
const CENTER = { transformBox: "fill-box", transformOrigin: "center" };
const LEFT = { transformBox: "fill-box", transformOrigin: "left center" };

const spring = (delay = 0) => ({ type: "spring", stiffness: 260, damping: 16, delay });
const pop = (delay = 0) => ({
  off: { scale: 0, opacity: 0 },
  on: { scale: 1, opacity: 1, transition: spring(delay) },
});
const draw = (delay = 0, duration = 0.6) => ({
  off: { pathLength: 0, opacity: 0 },
  on: { pathLength: 1, opacity: 1, transition: { duration, delay, ease: EASE } },
});
const slide = (delay = 0) => ({
  off: { scaleX: 0 },
  on: { scaleX: 1, transition: { duration: 0.6, delay, ease: EASE } },
});

function Root({ on, label, children }) {
  return (
    <m.svg
      viewBox="0 0 240 160"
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

/* 1. Tell us about your event: a form being filled in */
export function SceneBrief({ on, accent }) {
  return (
    <Root on={on} label="An event form being filled in with a pen">
      <rect x="68" y="14" width="112" height="132" rx="10" fill={PITH} />
      <rect x="68" y="14" width="112" height="26" rx="10" fill={accent} />
      <rect x="68" y="30" width="112" height="10" fill={accent} />
      {[62, 82, 102].map((y, i) => (
        <m.path
          key={y}
          d={`M84 ${y}H${[156, 140, 150][i]}`}
          stroke={INK}
          strokeOpacity=".4"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          variants={draw(0.2 + i * 0.25, 0.5)}
        />
      ))}
      <m.path d="M84 124l7 7 14-15" fill="none" stroke={accent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" variants={draw(1.1, 0.4)} />
      {/* date chip */}
      <m.g style={CENTER} variants={pop(0.3)}>
        <rect x="26" y="40" width="40" height="42" rx="8" fill={accent} />
        <rect x="26" y="40" width="40" height="12" rx="8" fill={INK} opacity=".35" />
        <circle cx="38" cy="66" r="3" fill={PITH} />
        <circle cx="50" cy="66" r="3" fill={PITH} />
        <circle cx="38" cy="76" r="3" fill={PITH} />
      </m.g>
      {/* pen writing */}
      <m.g variants={{ off: { x: 26, y: 24, opacity: 0 }, on: { x: 0, y: 0, opacity: 1, transition: { duration: 0.8, delay: 0.1, ease: EASE } } }}>
        <path d="M186 96l22-22 10 10-22 22-14 4z" fill={PITH} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M186 96l-4 14 14-4z" fill={accent} />
      </m.g>
    </Root>
  );
}

/* 2. Get your quote: an itemised quote arriving */
export function SceneQuote({ on, accent }) {
  return (
    <Root on={on} label="An itemised quote with a total">
      <rect x="52" y="12" width="136" height="136" rx="10" fill={PITH} />
      <rect x="66" y="26" width="52" height="8" rx="4" fill={INK} opacity=".7" />
      {[50, 70, 90].map((y, i) => (
        <g key={y}>
          <m.rect x="66" y={y} width={[70, 58, 64][i]} height="7" rx="3.5" fill={INK} opacity=".3" style={LEFT} variants={slide(0.2 + i * 0.2)} />
          <m.rect x="150" y={y} width="24" height="7" rx="3.5" fill={accent} style={LEFT} variants={slide(0.35 + i * 0.2)} />
        </g>
      ))}
      <line x1="66" y1="108" x2="174" y2="108" stroke={INK} strokeOpacity=".3" strokeWidth="2" strokeDasharray="4 4" />
      <m.rect x="124" y="118" width="50" height="16" rx="8" fill={accent} style={LEFT} variants={slide(0.9)} />
      <rect x="66" y="120" width="40" height="8" rx="4" fill={INK} opacity=".7" />
      {/* "sent" stamp */}
      <m.g style={CENTER} variants={{ off: { scale: 1.8, opacity: 0, rotate: -30 }, on: { scale: 1, opacity: 1, rotate: -14, transition: { type: "spring", stiffness: 300, damping: 16, delay: 1.2 } } }}>
        <circle cx="190" cy="42" r="22" fill="none" stroke={accent} strokeWidth="3" />
        <path d="M180 42l7 7 13-14" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </m.g>
    </Root>
  );
}

/* 3. Confirm with a deposit: coins in, padlock closes */
export function SceneDeposit({ on, accent }) {
  return (
    <Root on={on} label="Coins dropping in and a padlock closing to hold the date">
      {/* padlock */}
      <rect x="92" y="78" width="56" height="50" rx="10" fill={accent} />
      <m.path
        d="M102 78V64a18 18 0 0 1 36 0v14"
        fill="none"
        stroke={PITH}
        strokeWidth="9"
        strokeLinecap="round"
        variants={{ off: { y: -16 }, on: { y: 0, transition: { duration: 0.5, delay: 1, ease: EASE } } }}
      />
      <circle cx="120" cy="100" r="6" fill={INK} opacity=".55" />
      <rect x="117" y="102" width="6" height="14" rx="3" fill={INK} opacity=".55" />
      {/* coins */}
      {[{ x: 54, d: 0.2 }, { x: 186, d: 0.45 }, { x: 40, d: 0.7 }].map((c) => (
        <m.g key={c.x} variants={{ off: { y: -70, opacity: 0 }, on: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 120, damping: 11, delay: c.d } } }}>
          <circle cx={c.x} cy="118" r="14" fill="#F2D27A" />
          <circle cx={c.x} cy="118" r="9.5" fill="none" stroke="#B8902A" strokeWidth="1.8" />
          <text x={c.x} y="123" textAnchor="middle" fontSize="12" fontWeight="700" fill="#8A6A14">
            ₦
          </text>
        </m.g>
      ))}
      {/* held-date badge */}
      <m.g style={CENTER} variants={pop(1.3)}>
        <circle cx="170" cy="44" r="18" fill={PITH} />
        <path d="M161 44l6 6 11-12" fill="none" stroke={accent} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </m.g>
    </Root>
  );
}

/* 4. We deliver on the day: bunting and a table of bottles */
export function SceneDeliver({ on, accent }) {
  const bottles = [
    { x: 54, c: "#E0709A" },
    { x: 87, c: "#9BD67F" },
    { x: 120, c: accent },
    { x: 153, c: "#FFD84A" },
    { x: 186, c: "#FF8A9C" },
  ];
  const flags = [38, 66, 94, 122, 150, 178, 206];
  return (
    <Root on={on} label="A table of juice bottles under party bunting">
      {/* bunting */}
      <path d="M14 22Q120 52 226 22" fill="none" stroke={PITH} strokeOpacity=".6" strokeWidth="2" />
      {flags.map((x, i) => {
        const y = 22 + 30 * Math.sin((Math.PI * (x - 14)) / 212) * 0.95;
        return (
          <m.path
            key={x}
            d={`M${x - 8} ${y} L${x + 8} ${y} L${x} ${y + 17}z`}
            fill={["#E0709A", "#9BD67F", accent, "#FFD84A", "#FF8A9C", "#9BD67F", "#E0709A"][i]}
            style={{ transformBox: "fill-box", transformOrigin: "top center" }}
            variants={{ off: { scaleY: 0, opacity: 0 }, on: { scaleY: 1, opacity: 1, transition: { type: "spring", stiffness: 220, damping: 12, delay: 0.1 + i * 0.07 } } }}
          />
        );
      })}
      {/* table */}
      <rect x="22" y="128" width="196" height="8" rx="4" fill={PITH} opacity=".85" />
      <rect x="40" y="136" width="8" height="18" fill={PITH} opacity=".6" />
      <rect x="192" y="136" width="8" height="18" fill={PITH} opacity=".6" />
      {/* bottles rising one by one */}
      {bottles.map((b, i) => (
        <m.g
          key={b.x}
          variants={{ off: { y: 36, opacity: 0 }, on: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 140, damping: 13, delay: 0.5 + i * 0.12 } } }}
        >
          <g transform={`translate(${b.x} 128)`}>
            <rect x="-11" y="-42" width="22" height="42" rx="7" fill={b.c} />
            <rect x="-5" y="-56" width="10" height="16" rx="3" fill={b.c} />
            <rect x="-6" y="-61" width="12" height="7" rx="2.5" fill={INK} />
            <rect x="-7" y="-30" width="14" height="14" rx="3" fill={PITH} />
          </g>
        </m.g>
      ))}
      {/* sparkles */}
      {[{ x: 34, y: 80 }, { x: 206, y: 70 }].map((s, i) => (
        <m.path
          key={i}
          d={`M${s.x} ${s.y - 9}L${s.x + 3} ${s.y - 3}L${s.x + 9} ${s.y}L${s.x + 3} ${s.y + 3}L${s.x} ${s.y + 9}L${s.x - 3} ${s.y + 3}L${s.x - 9} ${s.y}L${s.x - 3} ${s.y - 3}z`}
          fill="#FFD84A"
          style={CENTER}
          variants={pop(1.2 + i * 0.2)}
        />
      ))}
    </Root>
  );
}

export const EVENT_SCENES = {
  brief: SceneBrief,
  quote: SceneQuote,
  deposit: SceneDeposit,
  deliver: SceneDeliver,
};