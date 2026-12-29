/* A droplet that flies from a button to the cart button in the header (the element
   marked data-cart-target), the same effect as "Add to order" in the best sellers.
   It uses the .droplet and .drop-fly classes from globals.css, adds one tiny element
   to the page and removes it when the flight ends. Does nothing with reduced motion. */

export function flyToCart(fromEl, color = "#E0709A") {
  if (typeof document === "undefined" || !fromEl) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const from = fromEl.getBoundingClientRect();
  const target = document
    .querySelector("[data-cart-target]")
    ?.getBoundingClientRect();
  const fromX = from.left + from.width / 2;
  const fromY = from.top + from.height / 2;
  const toX = target ? target.left + target.width / 2 : window.innerWidth - 48;
  const toY = target ? target.top + target.height / 2 : 36;

  const drop = document.createElement("span");
  drop.setAttribute("aria-hidden", "true");
  drop.className = "droplet drop-fly";
  drop.style.cssText = `left:${fromX - 7}px;top:${fromY - 7}px;background:${color};--dx:${toX - fromX}px;--dy:${toY - fromY}px`;
  drop.addEventListener("animationend", () => drop.remove());
  document.body.appendChild(drop);
  setTimeout(() => drop.remove(), 1500); // in case the animation never reports an end

  // a small bump on the cart button when the droplet arrives
  const cartEl = document.querySelector("[data-cart-target]");
  if (cartEl) {
    setTimeout(() => {
      cartEl.classList.remove("cart-bump");
      void cartEl.offsetWidth;
      cartEl.classList.add("cart-bump");
    }, 600);
  }
}
