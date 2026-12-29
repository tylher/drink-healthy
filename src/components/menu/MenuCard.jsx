"use client";

import DrinkArt from "@/components/DrinkArt";
import { INGREDIENTS } from "@/data/ingredients";
import { cart, formatNairaWhole, useCart } from "@/lib/cart";
import { flyToCart } from "@/lib/menu/cartfx";
import { m } from "motion/react";
import { useEffect, useRef, useState } from "react";

const EASE = [0.22, 1, 0.36, 1];
const MAX = 99;

export default function MenuCard({
  item,
  highlighted = false,
  priority = false,
}) {
  const d = INGREDIENTS[item.id];
  const accent = d?.accent ?? "#E0709A";
  const ink = d?.ink ?? "#8A1F45";
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { items } = useCart();
  const inCart = items.find((i) => i.id === item.id)?.quantity ?? 0;
  const button = useRef(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const add = () => {
    cart.add(item.id, qty);
    flyToCart(button.current, accent);
    setAdded(true);
    setQty(1);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1800);
  };

  return (
    <m.article
      id={`drink-${item.id}`}
      data-highlighted={highlighted ? "true" : undefined}
      aria-labelledby={`drink-name-${item.id}`}
      className="group relative flex h-full w-full scroll-mt-28 flex-col overflow-hidden rounded-panel bg-white transition-[transform,box-shadow] duration-500 ease-pour hover:-translate-y-1"
      style={{
        boxShadow: highlighted
          ? `0 0 0 3px ${accent}, 0 24px 50px -24px ${accent}`
          : "0 1px 2px rgba(59,12,29,.06), 0 14px 34px -20px rgba(59,12,29,.28)",
      }}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, ease: EASE },
      }}
      viewport={{ once: true, amount: 0.15 }}
    >
      <div className="relative">
        <DrinkArt item={item} priority={priority} />
        {inCart > 0 && (
          <span
            className="absolute right-3 top-3 rounded-full px-3 py-1 text-small font-semibold"
            style={{ background: accent, color: "#14332A" }}
          >
            {inCart} in your order
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 id={`drink-name-${item.id}`} className="font-display text-h3">
            {item.name}
          </h3>
          <p
            className="price shrink-0 text-[1.25rem] font-bold"
            style={{ color: ink }}
          >
            {item.price}
          </p>
        </div>
        <p className="mt-1 text-small text-ink-soft">
          {item.size}
          {item.variant ? ` · ${item.variant}` : ""}
        </p>

        <p className="mt-3 text-body text-ink-soft">{item.description}</p>
        <ul
          className="mt-3 flex flex-wrap gap-1.5"
          aria-label={`Ingredients of ${item.name}`}
        >
          {item.ingredients.map((i) => (
            <li
              key={i}
              className="rounded-full bg-rind px-2.5 py-0.5 text-small"
            >
              {i}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center gap-3 pt-5">
          <div
            role="group"
            aria-label={`Quantity of ${item.name}`}
            className="inline-flex shrink-0 items-center rounded-full border-2 border-ink/20"
          >
            <button
              type="button"
              aria-label={`Decrease quantity of ${item.name}`}
              disabled={qty <= 1}
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="grid size-11 place-items-center text-lg font-semibold disabled:opacity-35"
            >
              −
            </button>
            <output
              aria-live="polite"
              aria-label={`${item.name} quantity`}
              className="price min-w-8 text-center font-semibold"
            >
              {qty}
            </output>
            <button
              type="button"
              aria-label={`Increase quantity of ${item.name}`}
              disabled={qty >= MAX}
              onClick={() => setQty((q) => Math.min(MAX, q + 1))}
              className="grid size-11 place-items-center text-lg font-semibold disabled:opacity-35"
            >
              +
            </button>
          </div>

          <button
            ref={button}
            type="button"
            onClick={add}
            className="btn h-12 min-w-0 flex-1 whitespace-nowrap px-4"
            style={{
              background: added ? ink : accent,
              color: added ? "#FFFFFF" : "#14332A",
              "--btn-fill": added ? ink : "#FBF6F4",
              transition:
                "background-color 300ms, color 300ms, transform 180ms var(--ease-press)",
            }}
          >
            {added
              ? "Added"
              : qty > 1
                ? `Add · ${formatNairaWhole(item.priceValue * qty)}`
                : "Add to order"}
          </button>
        </div>
      </div>
    </m.article>
  );
}
