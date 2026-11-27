"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import { Logo } from "@/components/home/Scenes";
import CartDrawer from "@/components/CartDrawer";
import { NAV_LINKS, SITE, contactLinks } from "@/data/site";
import { useCart } from "@/lib/cart";
import { useFocusTrap } from "@/lib/useFocusTrap";

/* THE HEADER
   Wherever it sits, the header reads as part of the page:

   1. COLOUR THAT FOLLOWS THE SCENE. Every 300ms and on scroll it looks at what is
      painted directly under it (the hero's current juice colour, a dark best sellers
      slide, a pale section) and picks light or dark text to match. No section has to
      tell it anything, so new pages work automatically.
   2. TWO MODES. At the top of the page it is transparent and sits on the scene. Once
      you scroll it condenses into a floating capsule with the opposite colour, so it
      is always readable. It slips away while you scroll down and returns the moment
      you scroll up (it stays put if you are using the keyboard in it).
   3. CART. The bag button shows how many drinks are in the cart (lib/cart.js) and is
      the target of the "Add to order" droplet (data-cart-target). It opens the drawer.
   4. MOBILE. A full-screen menu opens as a circle growing from the menu button, with
      large links that roll up one by one.
   It is not shown on /admin. */

const EASE = [0.22, 1, 0.36, 1];
const INK = "#14332A";
const PITH = "#FBF6F4";

/* ---------- reading the colour under the header ---------- */
function parseColor(str) {
  const rgb = str.match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/);
  if (rgb) {
    const a = rgb[4] === undefined ? 1 : rgb[4].endsWith("%") ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
    return { r: +rgb[1], g: +rgb[2], b: +rgb[3], a };
  }
  const c = str.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\)/);
  if (c) {
    const a = c[4] === undefined ? 1 : c[4].endsWith("%") ? parseFloat(c[4]) / 100 : parseFloat(c[4]);
    return { r: +c[1] * 255, g: +c[2] * 255, b: +c[3] * 255, a };
  }
  return null;
}
const luminance = ({ r, g, b }) => {
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

/* "dark" = a dark background is under the header (use light text) */
function sampleTone() {
  const stack = document.elementsFromPoint?.(Math.round(window.innerWidth / 2), 36) ?? [];
  for (const el of stack) {
    if (el.closest("[data-site-header]")) continue;
    const cs = getComputedStyle(el);
    if (parseFloat(cs.opacity) < 0.5) continue; // a nearly invisible layer is not what you see
    const bg = parseColor(cs.backgroundColor);
    if (bg && bg.a > 0.6) return luminance(bg) < 0.35 ? "dark" : "light";
  }
  return "light";
}

function useUnderTone() {
  const [tone, setTone] = useState("light");
  useEffect(() => {
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setTone(sampleTone()));
    };
    run();
    window.addEventListener("scroll", run, { passive: true });
    window.addEventListener("resize", run);
    const id = setInterval(run, 300); // the hero changes colour by itself, without scrolling
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
      window.removeEventListener("scroll", run);
      window.removeEventListener("resize", run);
    };
  }, []);
  return tone;
}

/* ---------- small pieces ---------- */
function NavLink({ href, label, active }) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className="group relative inline-flex min-h-11 items-center px-1 font-semibold">
      {label}
      <span
        aria-hidden="true"
        className="absolute inset-x-1 bottom-1.5 h-[2px] origin-left rounded-full bg-current transition-transform duration-500 ease-pour"
        style={{ transform: active ? "scaleX(1)" : "scaleX(0)" }}
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-1 bottom-1.5 h-[2px] origin-left scale-x-0 rounded-full bg-current transition-transform duration-500 ease-pour group-hover:scale-x-100"
      />
    </Link>
  );
}

function Burger({ open }) {
  const line = "absolute left-0 block h-[2px] w-full rounded-full bg-current transition-transform duration-500 ease-pour";
  return (
    <span className="relative block h-3.5 w-6" aria-hidden="true">
      <span className={line} style={{ top: 0, transform: open ? "translateY(6px) rotate(45deg)" : "none" }} />
      <span className={line} style={{ top: 6, transform: open ? "scaleX(0)" : "none" }} />
      <span className={line} style={{ top: 12, transform: open ? "translateY(-6px) rotate(-45deg)" : "none" }} />
    </span>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 8h14l-1 12H6L5 8z" />
      <path d="M9 8V7a3 3 0 0 1 6 0v1" />
    </svg>
  );
}

/* ---------- the header ---------- */
export default function SiteHeader() {
  const pathname = usePathname() || "/";
  const tone = useUnderTone();
  const { count } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const lastY = useRef(0);
  const toggleRef = useRef(null);
  const panelRef = useRef(null);
  const cartButtonRef = useRef(null);
  const headerRef = useRef(null);

  // close the menu whenever the page changes
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // top mode, capsule mode, and slipping away while scrolling down
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 48);
      const keyboardInside = headerRef.current?.contains(document.activeElement);
      if (y < 120 || keyboardInside) setHidden(false);
      else if (y > lastY.current + 8) setHidden(true);
      else if (y < lastY.current - 8) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useFocusTrap(panelRef, menuOpen, { onEscape: () => setMenuOpen(false), extra: [toggleRef] });

  // a tiny bump on the bag when something is added
  const prevCount = useRef(count);
  useEffect(() => {
    if (count > prevCount.current && cartButtonRef.current) {
      const el = cartButtonRef.current;
      el.classList.remove("cart-bump");
      void el.offsetWidth;
      el.classList.add("cart-bump");
    }
    prevCount.current = count;
  }, [count]);

  if (pathname.startsWith("/admin")) return null;

  // colours: transparent over the scene at the top, a capsule of the opposite colour once scrolled
  const capsule = scrolled && !menuOpen;
  const lightText = menuOpen ? true : capsule ? tone === "light" : tone === "dark";
  const fg = lightText ? PITH : INK;
  const barBg = capsule ? (tone === "dark" ? PITH : INK) : "transparent";
  const links = contactLinks();
  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <header
          ref={headerRef}
          data-site-header
          data-tone={tone}
          className="pointer-events-none fixed inset-x-0 top-0 z-[70] transition-transform duration-500 ease-pour"
          style={{ transform: hidden && !menuOpen && !cartOpen ? "translateY(-130%)" : "none", color: fg }}
        >
          <div
            className="pointer-events-auto mx-auto flex items-center justify-between gap-4 transition-all duration-500 ease-pour"
            style={{
              maxWidth: capsule ? "72rem" : "80rem",
              marginTop: capsule ? "0.75rem" : 0,
              height: "4.5rem",
              paddingInline: capsule ? "1.5rem" : "var(--gutter)",
              borderRadius: capsule ? 999 : 0,
              width: capsule ? "calc(100% - 1.5rem)" : "100%",
              background: barBg,
              color: capsule ? (tone === "dark" ? INK : PITH) : fg,
              boxShadow: capsule ? "0 18px 40px -18px rgba(38,6,15,.5)" : "none",
              transitionProperty: "max-width, margin, padding, border-radius, width, background-color, color, box-shadow",
            }}
          >
            {/* logo */}
            <Link href="/" aria-label="Drink Healthy, home" className="group inline-flex min-h-11 items-center">
              <Logo
                className="h-11 w-auto transition-transform duration-500 ease-pour group-hover:-rotate-2 group-hover:scale-[1.03]"
                tone={(capsule ? tone === "light" : tone === "dark" || menuOpen) ? "light" : "dark"}
                title="Drink Healthy"
              />
            </Link>

            {/* links (desktop) */}
            <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
              {NAV_LINKS.map((l) => (
                <NavLink key={l.href} {...l} active={isActive(l.href)} />
              ))}
            </nav>

            {/* actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                href="/menu"
                className="btn hidden h-11 px-6 md:inline-flex"
                style={{
                  background: capsule ? (tone === "dark" ? "#8A1F45" : PITH) : tone === "dark" ? PITH : "#8A1F45",
                  color: capsule ? (tone === "dark" ? "#fff" : "#8A1F45") : tone === "dark" ? "#8A1F45" : "#fff",
                  "--btn-fill": capsule ? (tone === "dark" ? "#26060F" : "#E0709A") : tone === "dark" ? "#E0709A" : "#26060F",
                }}
              >
                Order now
              </Link>

              <button
                ref={cartButtonRef}
                type="button"
                data-cart-target
                aria-label={count ? `Open your order, ${count} ${count === 1 ? "drink" : "drinks"}` : "Open your order, empty"}
                aria-haspopup="dialog"
                onClick={() => setCartOpen(true)}
                className="relative grid size-11 place-items-center rounded-full"
              >
                <BagIcon />
                <AnimatePresence>
                  {count > 0 && (
                    <m.span
                      key="badge"
                      className="price absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full px-1 text-[11px] leading-5"
                      style={{ background: "#F2A23A", color: INK }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1, transition: { type: "spring", stiffness: 420, damping: 16 } }}
                      exit={{ scale: 0, transition: { duration: 0.15 } }}
                    >
                      {count > 99 ? "99+" : count}
                    </m.span>
                  )}
                </AnimatePresence>
              </button>

              <button
                ref={toggleRef}
                type="button"
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                onClick={() => setMenuOpen((o) => !o)}
                className="grid size-11 place-items-center rounded-full lg:hidden"
              >
                <Burger open={menuOpen} />
              </button>
            </div>
          </div>
        </header>

        {/* ---------- the mobile menu ---------- */}
        <AnimatePresence>
          {menuOpen && (
            <m.div
              key="menu"
              id="mobile-menu"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              tabIndex={-1}
              className="on-dark fixed inset-0 z-[60] overflow-y-auto bg-beet-950 text-pith outline-none lg:hidden"
              initial={{ clipPath: "circle(0px at 90% 44px)" }}
              animate={{ clipPath: "circle(160% at 90% 44px)", transition: { duration: 0.8, ease: EASE } }}
              exit={{ clipPath: "circle(0px at 90% 44px)", transition: { duration: 0.55, ease: EASE } }}
            >
              <div className="wrap flex min-h-full flex-col pb-10 pt-28">
                <nav aria-label="Mobile">
                  <ul className="space-y-1">
                    {[{ label: "Home", href: "/" }, ...NAV_LINKS].map((l, i) => (
                      <li key={l.href} className="overflow-hidden">
                        <m.div
                          initial={{ y: "110%" }}
                          animate={{ y: 0, transition: { duration: 0.8, ease: EASE, delay: 0.25 + i * 0.07 } }}
                        >
                          <Link
                            href={l.href}
                            onClick={() => setMenuOpen(false)}
                            aria-current={isActive(l.href) || (l.href === "/" && pathname === "/") ? "page" : undefined}
                            className="block py-1.5 font-display text-[length:clamp(2.75rem,13vw,5rem)] leading-none tracking-[-0.02em]"
                            style={{ color: (l.href === "/" ? pathname === "/" : isActive(l.href)) ? "#E0709A" : undefined }}
                          >
                            {l.label}
                          </Link>
                        </m.div>
                      </li>
                    ))}
                  </ul>
                </nav>

                <m.div
                  className="mt-10"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE, delay: 0.6 } }}
                >
                  <Link
                    href="/menu"
                    onClick={() => setMenuOpen(false)}
                    className="btn h-14 w-full"
                    style={{ background: "#E0709A", color: "#26060F", "--btn-fill": "#FBF6F4" }}
                  >
                    Order now
                  </Link>
                </m.div>

                <m.div
                  className="mt-auto pt-12"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.6, delay: 0.75 } }}
                >
                  <p className="text-small">{SITE.tagline}</p>
                  <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
                    {links.map((c) => (
                      <li key={c.href}>
                        <a
                          href={c.href}
                          {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="inline-flex min-h-11 items-center font-semibold underline decoration-2 underline-offset-[0.4em]"
                        >
                          {c.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </m.div>
              </div>
            </m.div>
          )}
        </AnimatePresence>

        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      </LazyMotion>
    </MotionConfig>
  );
}