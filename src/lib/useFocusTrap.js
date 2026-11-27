import { useEffect } from "react";

/* Keeps keyboard focus inside a dialog (the mobile menu, the cart drawer), closes it
   on Escape, locks page scrolling while it is open and puts focus back where it was
   when it closes. `extra` lists other elements that count as inside (for example the
   button that toggles the menu). */

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

let lockCount = 0;
const lock = () => {
  if (lockCount++ === 0) document.documentElement.style.overflow = "hidden";
};
const unlock = () => {
  if (--lockCount <= 0) {
    lockCount = 0;
    document.documentElement.style.overflow = "";
  }
};

export function useFocusTrap(ref, active, { onEscape, extra = [] } = {}) {
  useEffect(() => {
    if (!active || !ref.current) return;
    const node = ref.current;
    const previous = document.activeElement;
    lock();

    const items = () =>
      [...node.querySelectorAll(FOCUSABLE), ...extra.map((r) => r.current).filter(Boolean)].filter(
        (el) => el.getAttribute("aria-hidden") !== "true"
      );

    const first = node.querySelector("[data-autofocus]") || items()[0];
    (first || node).focus?.();

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onEscape?.();
        return;
      }
      if (e.key !== "Tab") return;
      const list = items();
      if (!list.length) return;
      const firstEl = list[0];
      const lastEl = list[list.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
      if (previous && document.contains(previous)) previous.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
}