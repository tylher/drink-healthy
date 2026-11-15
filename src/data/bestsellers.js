/* ---------------------------------------------------------------------------
   Best sellers data.

   PLACEHOLDERS: names, descriptions, ingredients, sizes and prices are invented
   so the design can be seen working. Replace them with the client's real
   best-selling juices (and confirm which ones actually sell best) before the pitch.

   IMAGES
   Each juice needs one "feature" image at /public/products/<id>/feature.png.
   It is a placeholder now. Overwrite it with the real image, same file name.
   See IMAGES.md for the spec (portrait, transparent background).

   COLOURS (three per juice, all taken from the juice itself)
   - deep:   the dark background of the slide (a very dark shade of the juice)
   - glow:   the soft light behind the bottle (the juice at full strength)
   - accent: the bright version of the juice colour. Used for highlighted words,
             the underline strokes, the order button and the timeline.
             It must stay readable on `deep` (at least 4.5:1 contrast).

   COPY
   - title: the juice name split into one or two display lines
   - hl: index of the title word drawn in the accent colour (-1 for none)
   - description: wrap 1 to 3 words in {braces} to highlight them in the accent
     colour with a drawn underline. Keep each highlight short (it never wraps).
   - priceValue is the price in naira as a number, sent to the cart.
   --------------------------------------------------------------------------- */

export const BEST_SELLERS = [
  {
    id: "beet-ginger",
    name: "Beet and ginger",
    title: ["Beet", "Ginger"],
    hl: 1,
    description:
      "Earthy {beetroot} and crisp apple, finished with a {sharp ginger kick}. Bold, bright and made fresh in Lagos.",
    ingredients: ["Beetroot", "Apple", "Ginger", "Lemon"],
    size: "350ml",
    price: "₦3,500",
    priceValue: 3500,
    image: {
      src: "/products/beet-ginger/feature.png",
      alt: "Drink Healthy beet and ginger juice with beetroot, apple and ginger",
    },
    deep: "#26060F",
    glow: "#8A1F45",
    accent: "#E0709A",
  },
  {
    id: "green-glow",
    name: "Green glow",
    title: ["Green", "Glow"],
    hl: 1,
    description:
      "Spinach, green apple and cucumber with a squeeze of lemon. {Light}, {bright} and made fresh in Lagos.",
    ingredients: ["Spinach", "Green apple", "Cucumber", "Lemon"],
    size: "350ml",
    price: "₦3,500",
    priceValue: 3500,
    image: {
      src: "/products/green-glow/feature.png",
      alt: "Drink Healthy green glow juice with spinach, green apple and cucumber",
    },
    deep: "#0F2A21",
    glow: "#3E7D3A",
    accent: "#9BD67F",
  },
  {
    id: "sunrise-zing",
    name: "Sunrise zing",
    title: ["Sunrise", "Zing"],
    hl: 1,
    description:
      "Sweet {orange} and {carrot} with ginger and lemon. A bright start to any day.",
    ingredients: ["Orange", "Carrot", "Ginger", "Lemon"],
    size: "350ml",
    price: "₦3,000",
    priceValue: 3000,
    image: {
      src: "/products/sunrise-zing/feature.png",
      alt: "Drink Healthy sunrise zing juice with orange, carrot and ginger",
    },
    deep: "#2A1306",
    glow: "#E8761A",
    accent: "#F2A23A",
  },
  {
    id: "pineapple-ginger",
    name: "Pineapple ginger",
    title: ["Pineapple", "Ginger"],
    hl: 0,
    description:
      "Juicy {pineapple} with a warm {ginger} edge. Sweet, sharp and made fresh in Lagos.",
    ingredients: ["Pineapple", "Ginger", "Lemon"],
    size: "350ml",
    price: "₦3,000",
    priceValue: 3000,
    image: {
      src: "/products/pineapple-ginger/feature.png",
      alt: "Drink Healthy pineapple and ginger juice",
    },
    deep: "#2A2006",
    glow: "#D9A400",
    accent: "#FFD84A",
  },
  {
    id: "watermelon-mint",
    name: "Watermelon mint",
    title: ["Watermelon", "Mint"],
    hl: 1,
    description:
      "Ripe {watermelon} with fresh {mint}. Made for hot afternoons and long conversations.",
    ingredients: ["Watermelon", "Mint", "Lime"],
    size: "350ml",
    price: "₦3,000",
    priceValue: 3000,
    image: {
      src: "/products/watermelon-mint/feature.png",
      alt: "Drink Healthy watermelon and mint juice",
    },
    deep: "#2E0A14",
    glow: "#D93A5B",
    accent: "#FF8A9C",
  },
];
