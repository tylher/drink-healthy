"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import { BACKDROP } from "@/data/events";

/* The top of the events page: a dark, calm introduction that explains the promise
   in a few words and points straight at the form. Returning visitors also see
   links to the requests they made on this device. */

const EASE = [0.22, 1, 0.36, 1];
const ACCENT = "#E0709A";
const FACTS = ["No payment to send a request", "A quote comes first", "A deposit confirms your date"];

function Line({ children, delay }) {
  return (
    <span className="block overflow-hidden pb-[0.25em] pt-[0.12em] -mb-[0.25em] -mt-[0.12em]">
      <m.span
        className="block"
        initial={{ y: "112%" }}
        animate={{ y: 0, transition: { duration: 1, ease: EASE, delay } }}
      >
        {children}
      </m.span>
    </span>
  );
}

function RecentRequests() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem("dh_event_requests") || "[]").slice(0, 3));
    } catch {}
  }, []);
  if (!items.length) return null;
  return (
    <div className="mt-12 max-w-md border-t border-pith/20 pt-6">
      <p className="text-small font-semibold">Your requests on this device</p>
      <ul className="mt-3 space-y-2">
        {items.map((r) => (
          <li key={r.ref}>
            <Link href={r.path} className="inline-flex min-h-11 items-center gap-2 underline decoration-2 underline-offset-[0.4em] hover:decoration-4">
              {r.occasion || "Event"}
              {r.date ? `, ${new Date(`${r.date}T00:00:00`).toLocaleDateString("en-NG", { day: "numeric", month: "short" })}` : ""}
              <span className="text-small opacity-80">View quote and progress</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function EventsHero() {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <section aria-labelledby="events-hero-title" className="on-dark relative isolate overflow-hidden bg-beet-950 text-pith">
          <Image src={BACKDROP.src} alt="" fill priority sizes="100vw" className="object-cover opacity-25 mix-blend-luminosity" />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: "radial-gradient(55% 60% at 80% 30%, rgba(138,31,69,.75), transparent 70%)" }}
          />
          <div className="wrap relative pb-24 pt-36 lg:pb-32 lg:pt-44">
            <h1 id="events-hero-title" className="font-display text-display-lg">
              <Line delay={0.1}>Book Drink Healthy</Line>
              <Line delay={0.22}>
                for your <span style={{ color: ACCENT }}>event</span>.
              </Line>
            </h1>
            <m.p
              className="mt-8 max-w-[44ch] text-body-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay: 0.7 } }}
            >
              Weddings, birthdays, office parties and everything in between. Tell us about your event in a few
              minutes. We send you a quote, you confirm with a deposit, and we deliver on the day.
            </m.p>

            <m.ul
              className="mt-8 flex flex-wrap gap-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.8, delay: 0.9 } }}
            >
              {FACTS.map((f) => (
                <li key={f} className="rounded-full border border-pith/30 px-4 py-2 text-small font-semibold">
                  {f}
                </li>
              ))}
            </m.ul>

            <m.div
              className="mt-10"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay: 1.05 } }}
            >
              <a
                href="#request"
                className="btn h-14 px-9"
                style={{ background: ACCENT, color: "#26060F", "--btn-fill": "#FBF6F4" }}
              >
                Start your request
              </a>
            </m.div>

            <RecentRequests />
          </div>
        </section>
      </LazyMotion>
    </MotionConfig>
  );
}