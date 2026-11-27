/* ---------------------------------------------------------------------------
   Hero showcase data. Names, prices, sizes and ingredients come from the real
   menu (data/menu.js). This file adds the presentation: colours, the two giant
   words, the bottle and the fruit layout.

   IMAGES
   Every `src` points at a placeholder PNG in /public/products/<drink-id>/.
   To go live, overwrite those files with the real images using the SAME file
   names (nothing in the code changes). See IMAGES.md for sizes and tips.
   - bottle: the real product photo (the 50cl bottle), transparent background
   - fruits[].src: one cut-out per fruit, transparent background
   If `bottle` is removed, the hero falls back to the drawn SVG bottle.
   If a fruit has no `src`, it falls back to a drawn SVG glyph (`kind`).

   COLOURS
   - bg / deep: the liquid that floods the hero (deep leads the wave as a shadow band)
   - fg: text colour on that background
   - cta: the circular order button (bg, text, hover fill)
   - juice / glass / cap / labelBg: used only by the SVG fallback bottle

   FRUIT LAYOUT
   - lx, ly: desktop position as a percentage of the hero (centre of the fruit)
   - s: desktop size in vw (capped at 11rem)
   - rot: resting rotation in degrees
   - z: stacking (10 = behind the bottle, 30 = in front)
   - d: pointer-parallax strength in px
   Fruit order matters: the index decides the mobile slot (see MOBILE_SLOTS).
   --------------------------------------------------------------------------- */

import { menuItem } from "./menu";

const m = (id) => menuItem(id);
const base = (id) => ({
  id,
  label: m(id).name,
  ingredients: m(id).ingredients,
  size: m(id).size,
  price: m(id).price,
});

export const PRODUCTS = [
  {
    ...base("beet-pop"),
    words: ["Beet", "Pop"],
    blurb: "Beetroot, pineapple and apple. Bold, bright and made fresh in Lagos.",
    bottle: { src: "/products/beet-pop/bottle.png", alt: "Bottle of Drink Healthy Beet Pop juice" },
    bg: "var(--color-beet-600)",
    deep: "var(--color-beet-950)",
    fg: "var(--color-pith)",
    juice: "#3B0C1D",
    glass: "rgba(251, 246, 244, 0.6)",
    cap: "#FBF6F4",
    labelBg: "#FBF6F4",
    cta: { bg: "var(--color-pith)", fg: "var(--color-ink)", fill: "var(--color-zest)" },
    fruits: [
      { name: "Beetroot", src: "/products/beet-pop/fruit-beetroot.png", kind: "beet", lx: 36, ly: 60, s: 12, rot: -16, z: 30, d: 30 },
      { name: "Pineapple", src: "/products/beet-pop/fruit-pineapple.png", kind: "pineapple", lx: 65, ly: 30, s: 9, rot: 20, z: 30, d: 24 },
      { name: "Apple", src: "/products/beet-pop/fruit-apple.png", kind: "apple-red", lx: 78, ly: 22, s: 7, rot: 12, z: 10, d: 14 },
    ],
  },
  {
    ...base("green-fuel"),
    words: ["Green", "Fuel"],
    blurb: "Cucumber, apples, lemon, grape and ginger. Light, bright and made fresh in Lagos.",
    bottle: { src: "/products/green-fuel/bottle.png", alt: "Bottle of Drink Healthy Green Fuel juice" },
    bg: "var(--color-leaf-600)",
    deep: "var(--color-forest-900)",
    fg: "var(--color-pith)",
    juice: "#1E4A3A",
    glass: "rgba(251, 246, 244, 0.6)",
    cap: "#FBF6F4",
    labelBg: "#FBF6F4",
    cta: { bg: "var(--color-pith)", fg: "var(--color-ink)", fill: "var(--color-zest)" },
    fruits: [
      { name: "Cucumber", src: "/products/green-fuel/fruit-cucumber.png", kind: "cucumber", lx: 33, ly: 20, s: 9, rot: -10, z: 30, d: 28 },
      { name: "Apple", src: "/products/green-fuel/fruit-green-apple.png", kind: "apple-green", lx: 36, ly: 62, s: 11, rot: 10, z: 30, d: 32 },
      { name: "Grape", src: "/products/green-fuel/fruit-grape.png", kind: "grape", lx: 66, ly: 32, s: 9, rot: 8, z: 30, d: 22 },
      { name: "Lemon", src: "/products/green-fuel/fruit-lemon.png", kind: "lemon", lx: 76, ly: 80, s: 7, rot: 14, z: 10, d: 16 },
    ],
  },
  {
    ...base("glow-up"),
    words: ["Glow", "UP"],
    blurb: "Carrot, orange and apple. A bright start to any day.",
    bottle: { src: "/products/glow-up/bottle.png", alt: "Bottle of Drink Healthy Glow UP juice" },
    bg: "var(--color-zest)",
    deep: "#C96A0E",
    fg: "var(--color-ink)",
    juice: "#D9560F",
    glass: "rgba(20, 51, 42, 0.5)",
    cap: "#14332A",
    labelBg: "#FBF6F4",
    cta: { bg: "var(--color-ink)", fg: "var(--color-pith)", fill: "var(--color-beet-600)" },
    fruits: [
      { name: "Orange", src: "/products/glow-up/fruit-orange.png", kind: "orange", lx: 35, ly: 60, s: 12, rot: 0, z: 30, d: 30 },
      { name: "Carrot", src: "/products/glow-up/fruit-carrot.png", kind: "carrot", lx: 66, ly: 30, s: 11, rot: 35, z: 30, d: 26 },
      { name: "Apple", src: "/products/glow-up/fruit-apple.png", kind: "apple-red", lx: 30, ly: 82, s: 8, rot: -12, z: 10, d: 34 },
    ],
  },
];