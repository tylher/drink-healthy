"use client";

import Link from "next/link";
import { useRef } from "react";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import { cart, cartLines, formatNairaWhole, useCart } from "@/lib/cart";
import { useFocusTrap } from "@/lib/useFocusTrap";
import { SITE } from "@/data/site";
import { MENU_NOTE } from "@/data/menu";

/* THE CART DRAWER: slides in from the right.
   Shows what is in the cart (from lib/cart.js), lets the visitor change quantities
   or remove a drink, and sends them to checkout. Prices come from the menu, and
   the total shown is a guide: the server works out the real total at checkout.
   Closes with the X, a click outside, or Escape. Keyboard focus stays inside while
   it is open and goes back to the cart button when it closes. */

const EASE = [0.22, 1, 0.36, 1];

function Stepper({ id, quantity, name }) {
  return (
    <div className="inline-flex items-center rounded-full border-2 border-ink/20">
      <button
        type="button"
        aria-label={`Remove one ${name}`}
        className="grid size-10 place-items-center text-lg font-semibold"
        onClick={() => cart.setQty(id, quantity - 1)}
      >
        −
      </button>
      <span className="price min-w-8 text-center" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        aria-label={`Add one ${name}`}
        className="grid size-10 place-items-center text-lg font-semibold"
        onClick={() => cart.setQty(id, quantity + 1)}
      >
        +
      </button>
    </div>
  );
}

export default function CartDrawer({ open, onClose }) {
  const panelRef = useRef(null);
  const { items, count } = useCart();
  const { lines, subtotal } = cartLines(items);
  useFocusTrap(panelRef, open, { onEscape: onClose });

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <AnimatePresence>
          {open && (
            <>
              <m.div
                key="scrim"
                aria-hidden="true"
                className="fixed inset-0 z-[80] bg-beet-950/60"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.3 } }}
                exit={{ opacity: 0, transition: { duration: 0.25 } }}
                onClick={onClose}
              />
              <m.aside
                key="panel"
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="cart-title"
                tabIndex={-1}
                className="fixed inset-y-0 right-0 z-[90] flex w-full max-w-[28rem] flex-col bg-pith text-ink shadow-float outline-none"
                initial={{ x: "100%" }}
                animate={{ x: 0, transition: { duration: 0.55, ease: EASE } }}
                exit={{ x: "100%", transition: { duration: 0.4, ease: EASE } }}
              >
                <header className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
                  <h2 id="cart-title" className="font-display text-h3">
                    Your order {count > 0 && <span className="price text-small text-ink-soft">({count})</span>}
                  </h2>
                  <button
                    type="button"
                    data-autofocus
                    aria-label="Close your order"
                    onClick={onClose}
                    className="grid size-11 place-items-center rounded-full border-2 border-ink/20"
                  >
                    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </header>

                <div className="flex-1 overflow-y-auto px-6 py-5">
                  {lines.length === 0 ? (
                    <div className="pt-6">
                      <p className="font-display text-h3">Your order is empty.</p>
                      <p className="mt-2 text-body-lg text-ink-soft">Start with a bottle of Beet Pop.</p>
                      <Link href="/menu" onClick={onClose} className="btn btn-primary mt-6 inline-flex h-12 px-7">
                        See the menu
                      </Link>
                    </div>
                  ) : (
                    <ul className="divide-y divide-ink/10">
                      <AnimatePresence initial={false}>
                        {lines.map(({ id, quantity, item }) => (
                          <m.li
                            key={id}
                            layout={false}
                            className="py-5"
                            initial={{ opacity: 0, x: 30 }}
                            animate={{ opacity: 1, x: 0, transition: { duration: 0.4, ease: EASE } }}
                            exit={{ opacity: 0, x: 30, transition: { duration: 0.25 } }}
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="font-display text-h3">{item.name}</p>
                                <p className="text-small text-ink-soft">
                                  {item.size} · {item.price} each
                                </p>
                              </div>
                              <p className="price font-semibold">{formatNairaWhole(item.priceValue * quantity)}</p>
                            </div>
                            <div className="mt-3 flex items-center justify-between">
                              <Stepper id={id} quantity={quantity} name={item.name} />
                              <button
                                type="button"
                                className="min-h-11 text-small font-semibold underline underline-offset-4"
                                onClick={() => cart.remove(id)}
                              >
                                Remove
                              </button>
                            </div>
                          </m.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  )}
                </div>

                {lines.length > 0 && (
                  <footer className="border-t border-ink/10 px-6 py-5">
                    <div className="flex items-baseline justify-between">
                      <span className="text-body-lg">Subtotal</span>
                      <span className="price text-[1.5rem] font-bold">{formatNairaWhole(subtotal)}</span>
                    </div>
                    <p className="mt-1 text-small text-ink-soft">
                      {MENU_NOTE}. Delivery and your date are chosen at checkout.
                    </p>
                    <Link href={SITE.checkoutHref} onClick={onClose} className="btn btn-primary mt-4 flex h-14 w-full">
                      Checkout
                    </Link>
                    <div className="mt-3 flex items-center justify-between text-small">
                      <button type="button" className="min-h-11 font-semibold underline underline-offset-4" onClick={onClose}>
                        Keep browsing
                      </button>
                      <Link href="/events" onClick={onClose} className="min-h-11 content-center font-semibold underline underline-offset-4">
                        Ordering for an event?
                      </Link>
                    </div>
                  </footer>
                )}
              </m.aside>
            </>
          )}
        </AnimatePresence>
      </LazyMotion>
    </MotionConfig>
  );
}