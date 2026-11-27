/* ---------------------------------------------------------------------------
   Best sellers data. Names, prices, sizes and ingredients come from the real menu
   (data/menu.js). This file adds the presentation: colours, the title split, the
   description wording and the image.

   WHICH DRINKS: these five are chosen from the menu for their distinct colours
   (beet red, green, orange, watermelon pink, golden). Confirm with the client
   which drinks really sell best, then swap the ids and colours.

   IMAGES
   Each drink needs one "feature" image at /public/products/<id>/feature.png.
   It is a placeholder now. Overwrite it with the real image, same file name.
   See IMAGES.md for the spec (portrait, transparent background).

   COLOURS (three per drink, all taken from the drink itself)
   - deep:   the dark background of the slide (a very dark shade of the drink)
   - glow:   the soft light behind the bottle (the drink at full strength)
   - accent: the bright version of the drink colour. Used for highlighted words,
             the underline strokes, the order button and the timeline.
             It must stay readable on `deep` (at least 4.5:1 contrast).

   COPY
   - title: the name split into one or two display lines
   - hl: index of the title word drawn in the accent colour (-1 for none)
   - description: wrap 1 to 3 words in {braces} to highlight them in the accent
     colour with a drawn underline. Keep each highlight short (it never wraps).
   --------------------------------------------------------------------------- */

import { menuItem } from "./menu";

const m = (id) => menuItem(id);
const base = (id) => ({
  id,
  name: m(id).name,
  ingredients: m(id).ingredients,
  size: m(id).size,
  price: m(id).price,
  priceValue: m(id).priceValue,
});

export const BEST_SELLERS = [
  {
    ...base("beet-pop"),
    title: ["Beet", "Pop"],
    hl: 1,
    description: "{Beetroot}, pineapple and apple. Bold, bright and made fresh in Lagos.",
    image: { src: "/products/beet-pop/feature.png", alt: "Drink Healthy Beet Pop juice with beetroot, pineapple and apple" },
    deep: "#26060F",
    glow: "#8A1F45",
    accent: "#E0709A",
  },
  {
    ...base("green-fuel"),
    title: ["Green", "Fuel"],
    hl: 1,
    description: "{Cucumber}, apples, lemon, grape and {ginger}. Light, bright and made fresh in Lagos.",
    image: { src: "/products/green-fuel/feature.png", alt: "Drink Healthy Green Fuel juice with cucumber, apple, lemon, grape and ginger" },
    deep: "#0F2A21",
    glow: "#3E7D3A",
    accent: "#9BD67F",
  },
  {
    ...base("glow-up"),
    title: ["Glow", "UP"],
    hl: 1,
    description: "Sweet {carrot}, {orange} and apple. A bright start to any day.",
    image: { src: "/products/glow-up/feature.png", alt: "Drink Healthy Glow UP juice with carrot, orange and apple" },
    deep: "#2A1306",
    glow: "#E8761A",
    accent: "#F2A23A",
  },
  {
    ...base("melon-splash"),
    title: ["Melon", "Splash"],
    hl: 1,
    description: "Juicy {watermelon}, pineapple and apple. Made for hot afternoons.",
    image: { src: "/products/melon-splash/feature.png", alt: "Drink Healthy Melon Splash juice with watermelon, pineapple and apple" },
    deep: "#2E0A14",
    glow: "#D93A5B",
    accent: "#FF8A9C",
  },
  {
    ...base("sunshine-glow"),
    title: ["Sunshine", "Glow"],
    hl: 0,
    description: "{Pineapple}, orange, lemon and {ginger}. Warm, sharp and made fresh in Lagos.",
    image: { src: "/products/sunshine-glow/feature.png", alt: "Drink Healthy SunshineGlow juice with pineapple, orange, lemon and ginger" },
    deep: "#2A2006",
    glow: "#D9A400",
    accent: "#FFD84A",
  },
];