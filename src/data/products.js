/* ---------------------------------------------------------------------------
   Hero showcase data.

   PLACEHOLDERS: product names, blurbs, ingredients, sizes and prices below are
   invented so the design can be seen working. Replace them with the client's
   real menu before showing the pitch.

   IMAGES
   Every `src` points at a placeholder PNG in /public/products/<product-id>/.
   To go live, overwrite those files with the real images using the SAME file
   names (nothing in the code changes). See IMAGES.md for sizes and tips.
   - bottle: the real product photo, transparent background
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

export const PRODUCTS = [
  {
    id: "beet-ginger",
    words: ["Beet", "Ginger"],
    label: "Beet and ginger",
    blurb: "Earthy beetroot and crisp apple, finished with a sharp ginger kick.",
    ingredients: ["Beetroot", "Apple", "Ginger", "Lemon"],
    size: "350ml",
    price: "₦3,500",
    bottle: {
      src: "/products/beet-ginger/bottle.png",
      alt: "Bottle of Drink Healthy beet and ginger juice",
    },
    bg: "var(--color-beet-600)",
    deep: "var(--color-beet-950)",
    fg: "var(--color-pith)",
    juice: "#3B0C1D",
    glass: "rgba(251, 246, 244, 0.6)",
    cap: "#FBF6F4",
    labelBg: "#FBF6F4",
    cta: {
      bg: "var(--color-pith)",
      fg: "var(--color-ink)",
      fill: "var(--color-zest)",
    },
    fruits: [
      { name: "Beetroot", src: "/products/beet-ginger/fruit-beetroot.png", kind: "beet", lx: 36, ly: 60, s: 12, rot: -16, z: 30, d: 30 },
      { name: "Ginger", src: "/products/beet-ginger/fruit-ginger.png", kind: "ginger", lx: 65, ly: 30, s: 9, rot: 24, z: 30, d: 24 },
      { name: "Apple", src: "/products/beet-ginger/fruit-apple.png", kind: "apple-red", lx: 78, ly: 22, s: 7, rot: 12, z: 10, d: 14 },
      { name: "Lemon", src: "/products/beet-ginger/fruit-lemon.png", kind: "lemon", lx: 31, ly: 80, s: 8, rot: -8, z: 30, d: 36 },
    ],
  },
  {
    id: "green-glow",
    words: ["Green", "Glow"],
    label: "Green glow",
    blurb: "Spinach, green apple and cucumber with a squeeze of lemon. Light and bright.",
    ingredients: ["Spinach", "Green apple", "Cucumber", "Lemon"],
    size: "350ml",
    price: "₦3,500",
    bottle: {
      src: "/products/green-glow/bottle.png",
      alt: "Bottle of Drink Healthy green glow juice",
    },
    bg: "var(--color-leaf-600)",
    deep: "var(--color-forest-900)",
    fg: "var(--color-pith)",
    juice: "#1E4A3A",
    glass: "rgba(251, 246, 244, 0.6)",
    cap: "#FBF6F4",
    labelBg: "#FBF6F4",
    cta: {
      bg: "var(--color-pith)",
      fg: "var(--color-ink)",
      fill: "var(--color-zest)",
    },
    fruits: [
      { name: "Spinach", src: "/products/green-glow/fruit-spinach.png", kind: "leaf", lx: 33, ly: 20, s: 10, rot: -30, z: 30, d: 28 },
      { name: "Green apple", src: "/products/green-glow/fruit-green-apple.png", kind: "apple-green", lx: 36, ly: 62, s: 11, rot: 10, z: 30, d: 32 },
      { name: "Cucumber", src: "/products/green-glow/fruit-cucumber.png", kind: "cucumber", lx: 66, ly: 32, s: 9, rot: 0, z: 30, d: 22 },
      { name: "Lemon", src: "/products/green-glow/fruit-lemon.png", kind: "lemon", lx: 76, ly: 80, s: 7, rot: 14, z: 10, d: 16 },
    ],
  },
  {
    id: "sunrise-zing",
    words: ["Sunrise", "Zing"],
    label: "Sunrise zing",
    blurb: "Orange and carrot with ginger and lemon. A bright start to the day.",
    ingredients: ["Orange", "Carrot", "Ginger", "Lemon"],
    size: "350ml",
    price: "₦3,000",
    bottle: {
      src: "/products/sunrise-zing/bottle.png",
      alt: "Bottle of Drink Healthy sunrise zing juice",
    },
    bg: "var(--color-zest)",
    deep: "#C96A0E",
    fg: "var(--color-ink)",
    juice: "#D9560F",
    glass: "rgba(20, 51, 42, 0.5)",
    cap: "#14332A",
    labelBg: "#FBF6F4",
    cta: {
      bg: "var(--color-ink)",
      fg: "var(--color-pith)",
      fill: "var(--color-beet-600)",
    },
    fruits: [
      { name: "Orange", src: "/products/sunrise-zing/fruit-orange.png", kind: "orange", lx: 35, ly: 60, s: 12, rot: 0, z: 30, d: 30 },
      { name: "Carrot", src: "/products/sunrise-zing/fruit-carrot.png", kind: "carrot", lx: 66, ly: 30, s: 11, rot: 35, z: 30, d: 26 },
      { name: "Ginger", src: "/products/sunrise-zing/fruit-ginger.png", kind: "ginger", lx: 30, ly: 82, s: 8, rot: -12, z: 10, d: 34 },
      { name: "Lemon", src: "/products/sunrise-zing/fruit-lemon.png", kind: "lemon", lx: 80, ly: 24, s: 8, rot: 8, z: 10, d: 14 },
    ],
  },
];