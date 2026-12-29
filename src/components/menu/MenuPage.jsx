"use client";

import MenuCard from "@/components/menu/MenuCard";
import { MENU, MENU_CATEGORIES, MENU_NOTE, menuItem } from "@/data/menu";
import { cartLines, formatNairaWhole, useCart } from "@/lib/cart";
import {
    SORTS,
    filterMenu,
    ingredientOptions,
    normalize,
} from "@/lib/menu/menufilter";
import {
    AnimatePresence,
    LazyMotion,
    MotionConfig,
    domAnimation,
    m,
    useReducedMotion,
} from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

/* THE MENU PAGE
   All 16 drinks in their categories, with:
   - SEARCH: by drink name, ingredient or description ("pineapple", "ginger", "smoothie").
   - CATEGORY: All, Zobo, Tigernut, Juices, Smoothies (with how many drinks match).
   - INGREDIENTS: pick one or more ("Contains"); a drink must have all of them.
   - SORT: menu order, price, or name.
   The filters are kept in the address (?q=pine&category=juices&has=pineapple,ginger&sort=price-asc),
   so a filtered menu can be shared or bookmarked.
   Other pages can point here:
     /menu                 the whole menu
     /menu#juices          jumps to a category (the footer does this)
     /menu?juice=beet-pop  scrolls to that drink and highlights it (the hero does this)
   Once something is in the order, a bar at the bottom opens the cart drawer. */

const EASE = [0.22, 1, 0.36, 1];
const OPTIONS = ingredientOptions(MENU);

function Chip({ pressed, onClick, children, count }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`flex min-h-11 shrink-0 items-center gap-2 rounded-full border-2 px-4 text-small font-semibold transition-colors duration-300 ${
        pressed
          ? "border-beet-600 bg-beet-600 text-white"
          : "border-ink/20 hover:border-ink/50"
      }`}
    >
      {children}
      {count != null && (
        <span
          className={`price text-small ${pressed ? "opacity-90" : "text-ink-soft"}`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

function OrderBar() {
  const { items, count } = useCart();
  const { subtotal } = cartLines(items);
  return (
    <AnimatePresence>
      {count > 0 && (
        <m.div
          key="bar"
          className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4"
          initial={{ y: 80, opacity: 0 }}
          animate={{
            y: 0,
            opacity: 1,
            transition: { type: "spring", stiffness: 260, damping: 22 },
          }}
          exit={{ y: 80, opacity: 0, transition: { duration: 0.25 } }}
        >
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("cart:open"))}
            className="btn pointer-events-auto h-14 gap-3 px-7 shadow-float"
            style={{
              background: "#14332A",
              color: "#FBF6F4",
              "--btn-fill": "#8A1F45",
            }}
          >
            View your order
            <span className="price">
              ({count}) · {formatNairaWhole(subtotal)}
            </span>
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export default function MenuPage({ initialJuice = "" }) {
  const reduce = useReducedMotion();
  const searchRef = useRef(null);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [has, setHas] = useState([]);
  const [sort, setSort] = useState("menu");
  const [moreOpen, setMoreOpen] = useState(false); // phones: the ingredient row
  const [highlight, setHighlight] = useState("");
  const [ready, setReady] = useState(false);

  /* ---------- read the address once (filters, a drink to highlight) ---------- */
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const cat = sp.get("category");
    if (cat && MENU_CATEGORIES.some((c) => c.id === cat)) setCategory(cat);
    setQ(sp.get("q") || "");
    const keys = (sp.get("has") || "")
      .split(",")
      .map(normalize)
      .filter((k) => OPTIONS.some((o) => o.key === k));
    setHas(keys);
    if (keys.length) setMoreOpen(true);
    const s = sp.get("sort");
    if (SORTS.some((x) => x.id === s)) setSort(s);

    const juice = sp.get("juice") || initialJuice;
    if (juice && menuItem(juice)) {
      setHighlight(juice);
      setTimeout(
        () =>
          document.getElementById(`drink-${juice}`)?.scrollIntoView({
            block: "center",
            behavior: reduce ? "auto" : "smooth",
          }),
        400,
      );
      setTimeout(() => setHighlight(""), 4500);
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- keep the address in step with the filters ---------- */
  useEffect(() => {
    if (!ready) return;
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (category !== "all") sp.set("category", category);
    if (has.length) sp.set("has", has.join(","));
    if (sort !== "menu") sp.set("sort", sort);
    const qs = sp.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`,
    );
  }, [q, category, has, sort, ready]);

  // "/" jumps to the search box (like many sites), unless you are already typing
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (
        /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) ||
        e.target.isContentEditable
      )
        return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  /* ---------- what is shown ---------- */
  const results = useMemo(
    () => filterMenu(MENU, { q, category, has, sort }),
    [q, category, has, sort],
  );
  // how many drinks each category would show with the current search and ingredients
  const counts = useMemo(() => {
    const base = filterMenu(MENU, { q, has });
    return Object.fromEntries([
      ["all", base.length],
      ...MENU_CATEGORIES.map((c) => [
        c.id,
        base.filter((i) => i.category === c.id).length,
      ]),
    ]);
  }, [q, has]);
  const groups = MENU_CATEGORIES.map((c) => ({
    ...c,
    items: results.filter((i) => i.category === c.id),
  })).filter((g) => g.items.length);
  const filtersActive =
    Boolean(q.trim()) ||
    category !== "all" ||
    has.length > 0 ||
    sort !== "menu";

  const toggleHas = (key) =>
    setHas((cur) =>
      cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key],
    );
  const clearAll = () => {
    setQ("");
    setCategory("all");
    setHas([]);
    setSort("menu");
  };

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div className="wrap pb-32 pt-32 lg:pt-40">
          {/* ---------- heading ---------- */}
          <header>
            <h1 className="font-display text-display-lg">The menu</h1>
            <p className="mt-4 max-w-[52ch] text-body-lg text-ink-soft">
              Fresh juices, zobo, tigernut and smoothies, made fresh in Lagos.{" "}
              {MENU_NOTE}. Prices are in naira.
            </p>
            <p className="mt-2 text-body">
              Curious what is in each one?{" "}
              <Link
                href="/ingredients"
                className="font-semibold underline decoration-2 underline-offset-[0.4em] hover:decoration-4"
              >
                See every ingredient
              </Link>
            </p>
          </header>

          {/* ---------- search, categories, filters (sticks under the header) ---------- */}
          {/* ---------- search, categories, filters ---------- */}
          <div
            role="search"
            aria-label="Search and filter the menu"
            className="mt-10 border-b border-ink/10 pb-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <label htmlFor="menu-search" className="sr-only">
                  Search the menu
                </label>
                <svg
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-soft"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-4-4" />
                </svg>
                <input
                  ref={searchRef}
                  id="menu-search"
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search drinks or ingredients"
                  autoComplete="off"
                  className="field pl-12 pr-12"
                />
                {q && (
                  <button
                    type="button"
                    aria-label="Clear the search"
                    onClick={() => {
                      setQ("");
                      searchRef.current?.focus();
                    }}
                    className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="size-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                )}
              </div>
              <div className="flex gap-3">
                <label htmlFor="menu-sort" className="sr-only">
                  Sort the menu
                </label>
                <select
                  id="menu-sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="field w-full sm:w-56"
                >
                  {SORTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  aria-expanded={moreOpen}
                  aria-controls="menu-ingredient-filters"
                  onClick={() => setMoreOpen((o) => !o)}
                  className="min-h-11 shrink-0 rounded-full border-2 border-ink/20 px-4 text-small font-semibold lg:hidden"
                >
                  Ingredients{has.length ? ` (${has.length})` : ""}
                </button>
              </div>
            </div>

            <div
              role="group"
              aria-label="Category"
              className="mt-3 flex gap-2 overflow-x-auto pb-1"
            >
              <Chip
                pressed={category === "all"}
                onClick={() => setCategory("all")}
                count={counts.all}
              >
                All
              </Chip>
              {MENU_CATEGORIES.map((c) => (
                <Chip
                  key={c.id}
                  pressed={category === c.id}
                  onClick={() => setCategory(c.id)}
                  count={counts[c.id]}
                >
                  {c.name}
                </Chip>
              ))}
            </div>

            <div
              id="menu-ingredient-filters"
              className={`mt-2 items-center gap-2 ${moreOpen ? "flex" : "hidden lg:flex"}`}
            >
              <span className="hidden shrink-0 text-small font-semibold text-ink-soft sm:inline">
                Contains
              </span>
              <div
                role="group"
                aria-label="Contains"
                className="flex gap-2 overflow-x-auto pb-1"
              >
                {OPTIONS.map((o) => (
                  <Chip
                    key={o.key}
                    pressed={has.includes(o.key)}
                    onClick={() => toggleHas(o.key)}
                  >
                    {o.label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>

          {/* ---------- the result ---------- */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p
              role="status"
              aria-live="polite"
              className="text-body text-ink-soft"
            >
              {results.length === MENU.length
                ? `All ${MENU.length} drinks`
                : results.length
                  ? `Showing ${results.length} of ${MENU.length} drinks`
                  : "No drinks match"}
            </p>
            {filtersActive && (
              <button
                type="button"
                onClick={clearAll}
                className="min-h-11 text-small font-semibold underline decoration-2 underline-offset-[0.4em]"
              >
                Clear filters
              </button>
            )}
          </div>

          {results.length === 0 ? (
            <div
              className="mt-10 rounded-panel bg-white p-8 sm:p-12"
              style={{ boxShadow: "0 24px 60px -34px rgba(59,12,29,.3)" }}
            >
              <h2 className="font-display text-h2">Nothing matches that</h2>
              <p className="mt-3 max-w-[48ch] text-body-lg text-ink-soft">
                {q.trim() ? <>We could not find “{q.trim()}”. </> : null}Try a
                different word, take an ingredient off, or look at the whole
                menu.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="btn btn-primary mt-6 h-12 px-7"
              >
                Clear filters
              </button>
            </div>
          ) : (
            groups.map((g) => (
              <section
                key={g.id}
                id={g.id}
                aria-labelledby={`cat-${g.id}`}
                className="mt-12 scroll-mt-28 first:mt-8"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h2 id={`cat-${g.id}`} className="font-display text-h2">
                    {g.name}
                  </h2>
                  <p className="price text-small text-ink-soft">
                    {g.items.length} {g.items.length === 1 ? "drink" : "drinks"}
                  </p>
                </div>
                <ul className="mt-6 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {g.items.map((item, i) => (
                    <li key={item.id} className="flex min-w-0">
                      <MenuCard
                        item={item}
                        highlighted={highlight === item.id}
                        priority={g === groups[0] && i < 3}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}

          <p className="mt-16 max-w-[56ch] text-small text-ink-soft">
            Allergies or dietary needs? Ask us before you order. Planning an
            event?{" "}
            <Link
              href="/events"
              className="font-semibold underline underline-offset-4"
            >
              Request a quote
            </Link>
            .
          </p>
        </div>

        <OrderBar />
      </LazyMotion>
    </MotionConfig>
  );
}
