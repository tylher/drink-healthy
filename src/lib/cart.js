import { useSyncExternalStore } from "react";
import { menuItem } from "@/data/menu";

/* THE CART (browser side)
   Keeps what the visitor wants to order, in this browser, so it survives a refresh
   and is shared by every tab. It stores ONLY ids and quantities. Names and prices
   always come from the menu at the moment they are shown, so a stale price can never
   linger in someone's browser. The server must still work out the real total at
   checkout.

   Anything can add to the cart without importing this file by dispatching
     window.dispatchEvent(new CustomEvent("cart:add", { detail: { id: "beet-pop", quantity: 1 } }))
   (the best sellers section already does). The header's cart button and drawer
   read from here. */

const KEY = "dh_cart_v1";
const MAX_PER_ITEM = 99;
const MAX_LINES = 50;

const EMPTY = { items: [], count: 0 };
let items = [];
let snapshot = EMPTY;
let loaded = false;
const listeners = new Set();

const clampQty = (q) => Math.max(0, Math.min(MAX_PER_ITEM, Math.floor(Number(q) || 0)));
const valid = (i) => i && typeof i.id === "string" && menuItem(i.id) && clampQty(i.quantity) > 0;

function recompute() {
  const list = items.map((i) => ({ id: i.id, quantity: i.quantity }));
  snapshot = { items: list, count: list.reduce((s, i) => s + i.quantity, 0) };
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {}
}

function emit() {
  recompute();
  persist();
  listeners.forEach((l) => l());
}

function readStorage() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    items = (Array.isArray(raw) ? raw : [])
      .filter(valid)
      .slice(0, MAX_LINES)
      .map((i) => ({ id: i.id, quantity: clampQty(i.quantity) }));
  } catch {
    items = [];
  }
  recompute();
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  readStorage();
  // another tab changed the cart
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      readStorage();
      listeners.forEach((l) => l());
    }
  });
  // anything on the page can add with a "cart:add" event
  window.addEventListener("cart:add", (e) => {
    const d = e.detail || {};
    cart.add(d.id, d.quantity ?? 1);
  });
}

export const cart = {
  add(id, quantity = 1) {
    load();
    if (!menuItem(id)) return;
    const found = items.find((i) => i.id === id);
    if (found) found.quantity = clampQty(found.quantity + clampQty(quantity));
    else if (items.length < MAX_LINES) items.push({ id, quantity: clampQty(quantity) || 1 });
    emit();
  },
  setQty(id, quantity) {
    load();
    const q = clampQty(quantity);
    items = q === 0 ? items.filter((i) => i.id !== id) : items.map((i) => (i.id === id ? { ...i, quantity: q } : i));
    emit();
  },
  remove(id) {
    load();
    items = items.filter((i) => i.id !== id);
    emit();
  },
  clear() {
    load();
    items = [];
    emit();
  },
};

function subscribe(listener) {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/* { items: [{ id, quantity }], count } — a new object only when something changed */
export function useCart() {
  return useSyncExternalStore(subscribe, () => snapshot, () => EMPTY);
}

/* Lines with their menu details, and the subtotal in naira */
export function cartLines(list) {
  const lines = list.map((i) => ({ ...i, item: menuItem(i.id) })).filter((l) => l.item);
  const subtotal = lines.reduce((s, l) => s + l.item.priceValue * l.quantity, 0);
  return { lines, subtotal };
}

export const formatNairaWhole = (n) => "₦" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

// test helper: forget everything held in memory (not for app code)
export function __resetCartForTests() {
  items = [];
  snapshot = EMPTY;
  loaded = false;
}