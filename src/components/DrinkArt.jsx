"use client";

import Image from "next/image";
import { useId } from "react";
import { FruitGlyph } from "@/components/home/Artwork";
import { INGREDIENTS } from "@/data/ingredients";
import { MENU_PHOTOS } from "@/data/menu-photos";

/* THE PICTURE ON A MENU CARD
   - If the drink has a photo in data/menu-photos.js, that photo is shown.
   - Otherwise a drawn bottle in the drink's own colours, with its first three
     ingredients drawn around it. Every drink looks different, and nothing is blank
     while the real photos are still to come. */

const SPOTS = [
  { left: "6%", top: "12%", size: "27%", rot: -14 },
  { left: "70%", top: "9%", size: "24%", rot: 12 },
  { left: "71%", top: "56%", size: "26%", rot: -8 },
];

const SIZES = "(min-width: 1024px) 22rem, (min-width: 640px) 45vw, 92vw";

export default function DrinkArt({ item, priority = false }) {
  const clipId = useId().replace(/:/g, "");
  const d = INGREDIENTS[item.id];
  const photo = MENU_PHOTOS[item.id];

  if (photo) {
    return (
      <div
        className="relative aspect-[4/3] overflow-hidden"
        style={{ background: d?.tint ?? "#F4E8E5" }}
      >
        <Image
          src={photo}
          alt={`${item.name}, ${item.size} bottle`}
          fill
          sizes={SIZES}
          priority={priority}
          className="object-contain"
        />
      </div>
    );
  }

  const tint = d?.tint ?? "#F4E8E5";
  const accent = d?.accent ?? "#E0709A";
  const glow = d?.glow ?? "#8A1F45";
  const deep = d?.deep ?? "#26060F";
  const kinds = (d?.lines ?? []).slice(0, 3).map((l) => l.kind);

  return (
    <div
      role="img"
      aria-label={`${item.name}, ${item.size} bottle with ${item.ingredients.join(", ").toLowerCase()}`}
      className="relative aspect-[4/3] overflow-hidden"
      style={{
        background: `radial-gradient(70% 85% at 50% 72%, ${accent}66, transparent 72%), ${tint}`,
      }}
    >
      <svg
        viewBox="0 0 100 170"
        className="absolute left-1/2 top-[6%] h-[88%] -translate-x-1/2"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M38 34h24v16c0 8 20 14 20 34v68c0 8-6 14-14 14H32c-8 0-14-6-14-14V84c0-20 20-26 20-34z" />
          </clipPath>
        </defs>
        <ellipse cx="50" cy="164" rx="32" ry="4" fill="rgba(20,51,42,.18)" />
        <path
          d="M38 34h24v16c0 8 20 14 20 34v68c0 8-6 14-14 14H32c-8 0-14-6-14-14V84c0-20 20-26 20-34z"
          fill="rgba(255,255,255,.55)"
        />
        <g clipPath={`url(#${clipId})`}>
          <rect x="10" y="74" width="80" height="100" fill={glow} />
          <rect
            x="10"
            y="74"
            width="80"
            height="6"
            fill={accent}
            opacity=".55"
          />
        </g>
        <path
          d="M30 96v50"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
          opacity=".4"
        />
        <rect x="29" y="104" width="42" height="42" rx="6" fill="#FBF6F4" />
        <text
          x="50"
          y="124"
          textAnchor="middle"
          fontSize="15"
          fill="#8A1F45"
          style={{ fontFamily: "var(--font-display)" }}
        >
          DH
        </text>
        <text
          x="50"
          y="139"
          textAnchor="middle"
          fontSize="8"
          fontWeight="700"
          fill="#4B6359"
          style={{ fontFamily: "var(--font-body)" }}
        >
          {item.size}
        </text>
        <rect x="36" y="14" width="28" height="20" rx="5" fill={deep} />
      </svg>

      {kinds.map((kind, i) => (
        <span
          key={`${kind}-${i}`}
          aria-hidden="true"
          className="absolute block"
          style={{
            left: SPOTS[i].left,
            top: SPOTS[i].top,
            width: SPOTS[i].size,
            aspectRatio: "1",
            rotate: `${SPOTS[i].rot}deg`,
          }}
        >
          <FruitGlyph kind={kind} />
        </span>
      ))}
    </div>
  );
}
