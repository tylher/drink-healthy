/* ---------------------------------------------------------------------------
   Ingredients: what goes into each drink, as printed on its receipt.

   The ingredient NAMES are exactly the ones on the printed menu. The drink list,
   names, prices and sizes come from the best sellers / menu data (matched by
   `id`). Every drink has its own list and its own length, which is the point: the
   receipt changes shape with the recipe (3 lines, 5 lines, ...).

   The menu does not give AMOUNTS, so none are shown: the amount column hides
   itself when no line has a `qty`. If the client wants amounts on the receipt, add
   `qty` to each line. The handwritten notes are our own short flavour descriptions
   (placeholders): confirm or rewrite them with the client.

   Per drink
   - tint:   a pale wash of the drink colour, the section background while selected
   - ink:    a darker, text-safe version of the drink colour
   - thanks: the handwritten line at the bottom of the receipt
   - lines:  the ingredients, in the order they print
       name  the ingredient (as on the menu)
       qty   optional amount in one bottle
       note  a short handwritten remark under the line (optional)
       kind  which drawn fruit to use as the little doodle (see FruitGlyph)
       src   optional cut-out photo, used for the fruit tossed beside the receipt.
             Only set it where the file exists (the hero drinks have placeholders).
       hero  true for the main ingredient: it gets a highlighter-pen swipe
   --------------------------------------------------------------------------- */

export const INGREDIENTS = {
  "beet-pop": {
    tint: "#F6DEE6",
    ink: "#8A1F45",
    thanks: "thank you, see you soon!",
    lines: [
      { name: "Beetroot", note: "earthy and sweet", kind: "beet", src: "/products/beet-pop/fruit-beetroot.png", hero: true },
      { name: "Pineapple", note: "juicy and tropical", kind: "pineapple", src: "/products/beet-pop/fruit-pineapple.png" },
      { name: "Apple", note: "crisp and bright", kind: "apple-red", src: "/products/beet-pop/fruit-apple.png" },
    ],
  },
  "green-fuel": {
    tint: "#DEEBD8",
    ink: "#2F602E",
    thanks: "stay fresh!",
    lines: [
      { name: "Cucumber", note: "cool and light", kind: "cucumber", src: "/products/green-fuel/fruit-cucumber.png", hero: true },
      { name: "Apple", note: "tart and crisp", kind: "apple-green", src: "/products/green-fuel/fruit-green-apple.png" },
      { name: "Lemon", note: "a bright finish", kind: "lemon", src: "/products/green-fuel/fruit-lemon.png" },
      { name: "Grape", note: "a touch of sweet", kind: "grape", src: "/products/green-fuel/fruit-grape.png" },
      { name: "Ginger", note: "a little warmth", kind: "ginger" },
    ],
  },
  "glow-up": {
    tint: "#FCE9C9",
    ink: "#A65600",
    thanks: "glow on!",
    lines: [
      { name: "Carrot", note: "gentle sweetness", kind: "carrot", src: "/products/glow-up/fruit-carrot.png", hero: true },
      { name: "Orange", note: "sweet and juicy", kind: "orange", src: "/products/glow-up/fruit-orange.png" },
      { name: "Apple", note: "crisp and bright", kind: "apple-red", src: "/products/glow-up/fruit-apple.png" },
    ],
  },
  "melon-splash": {
    tint: "#FAD9DF",
    ink: "#B42246",
    thanks: "cool down, sip slow!",
    lines: [
      { name: "Watermelon", note: "ripe and cooling", kind: "watermelon", hero: true },
      { name: "Pineapple", note: "juicy and tropical", kind: "pineapple" },
      { name: "Apple", note: "crisp and bright", kind: "apple-red" },
    ],
  },
  "sunshine-glow": {
    tint: "#FFF1B8",
    ink: "#7A5C00",
    thanks: "enjoy every sip!",
    lines: [
      { name: "Pineapple", note: "juicy and tropical", kind: "pineapple", hero: true },
      { name: "Orange", note: "sweet and juicy", kind: "orange" },
      { name: "Lemon", note: "keeps it sharp", kind: "lemon" },
      { name: "Ginger", note: "a warm edge", kind: "ginger" },
    ],
  },
};