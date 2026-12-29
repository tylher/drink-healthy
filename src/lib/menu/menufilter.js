import { MENU_CATEGORIES } from "@/data/menu";

/* The menu's searching, filtering and sorting. Plain functions, so the page stays simple
   and the behaviour can be tested on its own. */

export const SORTS = [
  { id: "menu", label: "Menu order" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "name", label: "Name: A to Z" },
];

const CATEGORY_NAME = Object.fromEntries(
  MENU_CATEGORIES.map((c) => [c.id, c.name]),
);

// lower case, no accents, so "Crème" and "creme" match
export const normalize = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

// "pineapples" should find "pineapple"
const stems = (token) =>
  token.length > 3 && token.endsWith("s")
    ? [token, token.slice(0, -1)]
    : [token];

const haystack = (item) =>
  normalize(
    [
      item.name,
      item.variant,
      item.note,
      item.description,
      CATEGORY_NAME[item.category],
      ...item.ingredients,
    ]
      .filter(Boolean)
      .join(" "),
  );

/* options: { q, category ("all" or an id), has: [ingredient keys, ALL must be present], sort } */
export function filterMenu(
  items,
  { q = "", category = "all", has = [], sort = "menu" } = {},
) {
  const tokens = normalize(q).split(/\s+/).filter(Boolean);
  let list = items
    .map((item, order) => ({ item, order }))
    .filter(({ item }) => category === "all" || item.category === category)
    .filter(({ item }) =>
      has.every((k) => item.ingredients.some((i) => normalize(i) === k)),
    )
    .filter(({ item }) => {
      if (!tokens.length) return true;
      const hay = haystack(item);
      return tokens.every((t) => stems(t).some((s) => hay.includes(s)));
    });

  const byOrder = (a, b) => a.order - b.order;
  if (sort === "price-asc")
    list.sort((a, b) => a.item.priceValue - b.item.priceValue || byOrder(a, b));
  else if (sort === "price-desc")
    list.sort((a, b) => b.item.priceValue - a.item.priceValue || byOrder(a, b));
  else if (sort === "name")
    list.sort(
      (a, b) => a.item.name.localeCompare(b.item.name) || byOrder(a, b),
    );
  return list.map((x) => x.item);
}

/* Ingredients worth offering as filters: used by at least two drinks, most common first.
   Returns [{ key, label, count }] */
export function ingredientOptions(items, minCount = 2) {
  const map = new Map();
  for (const item of items) {
    for (const name of item.ingredients) {
      const key = normalize(name);
      const entry = map.get(key) || { key, label: name, count: 0 };
      entry.count += 1;
      map.set(key, entry);
    }
  }
  return [...map.values()]
    .filter((e) => e.count >= minCount)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}
