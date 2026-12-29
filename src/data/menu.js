/* ---------------------------------------------------------------------------
   THE MENU: the single source of truth for every drink and its price.
   Taken from the printed "Juice Menu" (all bottles are 50cl). The hero, best
   sellers, ingredients, events form and the admin quote builder all read from
   here, so a price or a name is changed in ONE place.

   priceValue is in naira. Ingredients are exactly as printed on the menu.
   description is our own short line for the menu page (placeholder wording built
   from the printed ingredients: confirm or rewrite it with the client).
   --------------------------------------------------------------------------- */

export const MENU_SIZE = "50cl";
export const MENU_NOTE = "All bottles are 50cl";

const naira = (n) => "₦" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const item = (id, name, category, ingredients, priceValue, extra = {}) => ({
  id,
  name,
  category,
  ingredients,
  priceValue,
  price: naira(priceValue),
  size: MENU_SIZE,
  ...extra,
});

export const MENU_CATEGORIES = [
  { id: "zobo", name: "Zobo drinks" },
  { id: "tigernut", name: "Tigernut drinks" },
  { id: "juices", name: "Juices" },
  { id: "smoothies", name: "Smoothies" },
];

export const MENU = [
  // Zobo drinks
  item(
    "zobo",
    "Zobo",
    "zobo",
    ["Sugar", "Pineapple", "Apple", "Orange", "Berries"],
    2000,
    {
      variant: "With or without ginger",
      description:
        "Zobo made with sugar, pineapple, apple, orange and berries. Choose it with or without ginger.",
    },
  ),

  // Tigernut drinks
  item(
    "tigernut",
    "Tigernut",
    "tigernut",
    ["Dates", "Tigernuts", "Coconut"],
    2500,
    { description: "A creamy blend of dates, tigernuts and coconut." },
  ),

  // Juices
  item(
    "pineapple-juice",
    "Pineapple Juice",
    "juices",
    ["Pineapple", "Ginger"],
    2500,
    {
      note: "Fresh pineapple and ginger",
      description: "Fresh pineapple with a little ginger.",
    },
  ),
  item("melonpine", "MelonPine", "juices", ["Watermelon", "Pineapple"], 2500, {
    description: "Watermelon and pineapple, juiced together.",
  }),
  item(
    "sunshine-glow",
    "SunshineGlow",
    "juices",
    ["Pineapple", "Orange", "Lemon", "Ginger"],
    3000,
    { description: "Pineapple, orange and lemon with a warm ginger edge." },
  ),
  item("watermelon-juice", "Watermelon Juice", "juices", ["Watermelon"], 2500, {
    note: "Fresh watermelon",
    description: "Fresh watermelon juice.",
  }),
  item(
    "beet-pop",
    "Beet Pop",
    "juices",
    ["Beetroot", "Pineapple", "Apple"],
    3500,
    { description: "Beetroot, pineapple and apple for an earthy, fruity sip." },
  ),
  item("orange-juice", "Orange Juice", "juices", ["Orange"], 3500, {
    note: "Fresh orange",
    description: "Fresh orange juice.",
  }),
  item("apple-juice", "Apple Juice", "juices", ["Apple"], 5000, {
    description: "Apple juice.",
  }),
  item(
    "melon-splash",
    "Melon Splash",
    "juices",
    ["Watermelon", "Pineapple", "Apple"],
    3500,
    { description: "Watermelon, pineapple and apple, bright and refreshing." },
  ),
  item("glow-up", "Glow UP", "juices", ["Carrot", "Orange", "Apple"], 3500, {
    description: "Carrot, orange and apple, sweet and sunny.",
  }),
  item("guavela", "Guavela", "juices", ["Guava", "Apple"], 5000, {
    description: "Guava and apple, smooth and fragrant.",
  }),
  item(
    "palm-and-pine",
    "Palm and Pine",
    "juices",
    ["Pineapple", "Coconut"],
    3500,
    { description: "Pineapple and coconut for a tropical treat." },
  ),
  item(
    "green-fuel",
    "Green Fuel",
    "juices",
    ["Cucumber", "Apple", "Lemon", "Grape", "Ginger"],
    3500,
    {
      description:
        "Cucumber, apples, lemon, grape and ginger, light and green.",
    },
  ),

  // Smoothies
  item(
    "blueberry-crush",
    "Blueberry Crush",
    "smoothies",
    ["Blueberries", "Banana", "Sweetened yoghurt"],
    3000,
    {
      description:
        "A smoothie of blueberries and banana with sweetened yoghurt.",
    },
  ),
  item(
    "carrot-crush",
    "Carrot Crush",
    "smoothies",
    ["Carrot", "Banana", "Sweetened yoghurt"],
    3000,
    { description: "A smoothie of carrot and banana with sweetened yoghurt." },
  ),
];

export const menuItem = (id) => MENU.find((m) => m.id === id);
export const menuByCategory = (categoryId) =>
  MENU.filter((m) => m.category === categoryId);
