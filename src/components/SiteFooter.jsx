"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LazyMotion, MotionConfig, domAnimation, m, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Logo } from "@/components/home/Scenes";
import { BEST_SELLERS } from "@/data/bestsellers";
import { FOOTER_COLUMNS, SITE, contactLinks } from "@/data/site";

/* THE FOOTER
   Dark, calm and a little theatrical:
   - A closing invitation with the two things people come here to do.
   - Link columns: the menu by category, places to explore, and ways to get in touch
     (a contact method that is not set up is left out).
   - A giant "Drink Healthy". As the footer scrolls into view the word fills from the
     bottom like a bottle being poured, in the colour of the juice the visitor last
     looked at (it listens for the "juice:change" event the sections send).
   - A "Back to top" button.
   It is not shown on /admin. */

const EASE = [0.22, 1, 0.36, 1];

function FooterLink({ href, children, external }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group relative inline-flex min-h-11 items-center"
    >
      {children}
      <span aria-hidden="true" className="absolute bottom-2 left-0 h-[2px] w-full origin-left scale-x-0 rounded-full bg-current transition-transform duration-500 ease-pour group-hover:scale-x-100" />
    </a>
  );
}

export default function SiteFooter() {
  const pathname = usePathname() || "/";
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const [accent, setAccent] = useState(BEST_SELLERS[0].accent);
  const [year, setYear] = useState(2026); // fallback so there's no layout shift

useEffect(() => {
  setYear(new Date().getFullYear());
}, []);

  // pick up the colour of the juice last looked at
  useEffect(() => {
    const initial = document.documentElement.dataset.juiceId;
    const fromId = (id) => BEST_SELLERS.find((b) => b.id === id)?.accent;
    if (initial && fromId(initial)) setAccent(fromId(initial));
    const onJuice = (e) => setAccent(e.detail.accent || fromId(e.detail.id) || accent);
    window.addEventListener("juice:change", onJuice);
    return () => window.removeEventListener("juice:change", onJuice);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const fill = useTransform(scrollYProgress, (v) => {
    const p = reduce ? 1 : Math.min(1, Math.max(0, (v - 0.35) / 0.55));
    return `inset(${((1 - p) * 100).toFixed(1)}% 0 0 0)`;
  });

  if (pathname.startsWith("/admin")) return null;
  const contacts = contactLinks();

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <footer ref={ref} className="on-dark relative overflow-hidden bg-beet-950 text-pith">
          <div className="wrap pb-6 pt-24 lg:pt-32">
            {/* closing invitation */}
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <h2 className="max-w-[16ch] font-display text-display-lg">
                Thirsty? Let us{" "}
                <span className="relative whitespace-nowrap" style={{ color: accent, transition: "color 800ms" }}>
                  pour
                </span>
                .
              </h2>
              <div className="flex flex-wrap gap-4">
                <Link href="/menu" className="btn h-14 px-8" style={{ background: accent, color: "#26060F", "--btn-fill": "#FBF6F4", transition: "background-color 800ms" }}>
                  Order now
                </Link>
                <Link href="/events" className="btn btn-ghost h-14 px-8">
                  Plan an event
                </Link>
              </div>
            </div>

            {/* columns */}
            <div className="mt-20 grid gap-12 border-t border-pith/20 pt-12 sm:grid-cols-2 lg:grid-cols-12">
              <div className="sm:col-span-2 lg:col-span-4">
                <Link href="/" aria-label="Drink Healthy, home" className="inline-block">
                  <Logo className="h-16 w-auto" tone="light" />
                </Link>
                <p className="mt-5 max-w-[30ch] text-body-lg">{SITE.tagline}</p>
                <p className="mt-2 text-small">{SITE.note}</p>
              </div>

              {FOOTER_COLUMNS.map((col) => (
                <nav key={col.title} aria-label={col.title} className="lg:col-span-2">
                  <h3 className="font-display text-h3">{col.title}</h3>
                  <ul className="mt-4 space-y-0.5">
                    {col.links.map((l) => (
                      <li key={l.label}>
                        <FooterLink href={l.href}>{l.label}</FooterLink>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}

              <div className="lg:col-span-4">
                <h3 className="font-display text-h3">Get in touch</h3>
                <ul className="mt-4 space-y-0.5">
                  {contacts.map((c) => (
                    <li key={c.href}>
                      <FooterLink href={c.href} external={c.external}>
                        {c.label}
                      </FooterLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* the giant word, filled like a bottle being poured */}
          <div aria-hidden="true" className="relative mt-6 select-none overflow-hidden px-[var(--gutter)] pb-2">
            <p
              className="whitespace-nowrap text-center font-display text-[length:clamp(3rem,15.5vw,16rem)] leading-[0.9] tracking-[-0.03em]"
              style={{ color: "transparent", WebkitTextStroke: "1.5px rgba(251,246,244,0.28)" }}
            >
              Drink Healthy
            </p>
            <m.p
              className="absolute inset-x-[var(--gutter)] top-0 whitespace-nowrap text-center font-display text-[length:clamp(3rem,15.5vw,16rem)] leading-[0.9] tracking-[-0.03em]"
              style={{ color: accent, clipPath: fill, transition: "color 800ms" }}
            >
              Drink Healthy
            </m.p>
          </div>

          {/* small print */}
          <div className="wrap flex flex-wrap items-center justify-between gap-4 pb-8 pt-4 text-small">
            <p>© {year} {SITE.name}. Made in Lagos.</p>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
              className="btn btn-ghost h-11 gap-2 px-5"
            >
              Back to top
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </button>
          </div>
        </footer>
      </LazyMotion>
    </MotionConfig>
  );
}