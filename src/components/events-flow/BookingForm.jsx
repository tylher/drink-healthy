"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import { BEST_SELLERS } from "@/data/bestsellers";
import { MENU, MENU_CATEGORIES, MENU_NOTE, menuItem } from "@/data/menu";
import { OCCASIONS } from "@/data/events";
import { validateRequest, todayLagos } from "@/lib/events/validate";
import EventTicket from "./EventTicket";

/* THE BOOKING FORM (a request, not a purchase)
   Five short steps: occasion, when and where, drinks, your details, review.
   - Each step is checked before moving on, with the same rules the server uses.
   - The draft is kept in sessionStorage, so a refresh does not lose it.
   - On send, the browser posts to /api/events/requests and then opens the
     customer's quote page (/events/quote/[ref]/[token]), which shows progress.
   - A hidden "company" field catches bots (people never see or fill it).
   Pass initialOccasion (from /events?occasion=Wedding) to preselect the occasion. */

const EASE = [0.22, 1, 0.36, 1];
const STEPS = ["Occasion", "When and where", "Drinks", "Your details", "Review"];
const FIELDS = [
  ["occasion", "occasionOther"],
  ["date", "timeWindow", "guests", "venueArea", "venueAddress"],
  ["drinks", "notes"],
  ["name", "phone", "email", "contactMethod"],
  [],
];
const DRAFT_KEY = "dh_event_draft_v1";
const RECENT_KEY = "dh_event_requests";
const AREAS = ["Lekki Phase 1", "Victoria Island", "Ikoyi", "Ajah", "Ikeja", "Yaba", "Surulere", "Maryland", "Magodo", "Gbagada", "Apapa", "Festac"];
const WINDOWS = [
  ["morning", "Morning"],
  ["afternoon", "Afternoon"],
  ["evening", "Evening"],
  ["not-sure", "Not sure yet"],
];
const METHODS = [
  ["whatsapp", "WhatsApp"],
  ["call", "Phone call"],
  ["email", "Email"],
];

const INITIAL = {
  occasion: "",
  occasionOther: "",
  date: "",
  timeWindow: "not-sure",
  guests: 40,
  venueArea: "",
  venueAddress: "",
  drinks: [],
  drinksSurprise: false,
  notes: "",
  name: "",
  phone: "",
  email: "",
  contactMethod: "whatsapp",
  company: "", // honeypot
};

function Field({ id, label, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-small font-semibold">
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-small text-ink-soft">{hint}</p>}
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-small font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function Chip({ selected, onClick, children, dot, role = "button" }) {
  return (
    <button
      type="button"
      role={role === "radio" ? "radio" : undefined}
      aria-checked={role === "radio" ? selected : undefined}
      aria-pressed={role === "button" ? selected : undefined}
      onClick={onClick}
      className={`flex min-h-11 items-center gap-2 rounded-full border-2 px-4 py-2.5 text-small font-semibold transition-colors duration-300 ${
        selected ? "border-beet-600 bg-beet-600 text-white" : "border-ink/20 text-ink hover:border-ink/50"
      }`}
    >
      {dot && <span className="size-3 rounded-full" style={{ background: dot, boxShadow: "0 0 0 2px rgba(255,255,255,.7)" }} />}
      {children}
    </button>
  );
}

export default function BookingForm({ initialOccasion = "" }) {
  const router = useRouter();
  const headingRef = useRef(null);
  const [data, setData] = useState(INITIAL);
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState({}); // which steps should display their errors
  const [serverErrors, setServerErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [ready, setReady] = useState(false);
  const [minDate, setMinDate] = useState("");
  const [maxDate, setMaxDate] = useState("");


  /* ----- restore a saved draft, or preselect the occasion from the link ----- */
  useEffect(() => {
    let draft = null;
    try {
      draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null");
    } catch {}
    if (draft?.data) {
      setData({ ...INITIAL, ...draft.data, company: "" });
      setStep(Math.min(draft.step ?? 0, STEPS.length - 1));
    } else if (initialOccasion) {
      const hit = OCCASIONS.find((o) => o.label.toLowerCase() === initialOccasion.toLowerCase());
      if (hit) setData((d) => ({ ...d, occasion: hit.label, guests: hit.guests ?? d.guests }));
    }
    setReady(true);
  }, [initialOccasion]);

  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ data: { ...data, company: "" }, step }));
    } catch {}
  }, [data, step, ready]);

  const set = (patch) => setData((d) => ({ ...d, ...patch }));
  const { ok, errors: allErrors } = useMemo(() => validateRequest(data), [data]);
  const errors = { ...allErrors, ...serverErrors };
  const stepErrors = (s) => Object.fromEntries(FIELDS[s].filter((f) => errors[f]).map((f) => [f, errors[f]]));
  const visible = (field) => (shown[FIELDS.findIndex((fs) => fs.includes(field))] ? errors[field] : undefined);

  const go = (to) => {
    setStep(to);
    setServerErrors({});
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  const next = () => {
    const errs = stepErrors(step);
    if (Object.keys(errs).length) {
      setShown((s) => ({ ...s, [step]: true }));
      requestAnimationFrame(() => document.getElementById(`bf-${Object.keys(errs)[0]}`)?.focus());
      return;
    }
    go(step + 1);
  };

  const toggleDrink = (id) =>
    set({ drinks: data.drinks.includes(id) ? data.drinks.filter((d) => d !== id) : [...data.drinks, id] });

  /* ----- send ----- */
  const submit = async () => {
    setFormError("");
    if (!ok) {
      const bad = FIELDS.findIndex((_, s) => Object.keys(stepErrors(s)).length);
      setShown((s) => ({ ...s, [bad]: true }));
      go(bad);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/events/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 422 && json.errors) {
        setServerErrors(json.errors);
        const bad = FIELDS.findIndex((fs) => fs.some((f) => json.errors[f]));
        setShown((s) => ({ ...s, [Math.max(bad, 0)]: true }));
        go(Math.max(bad, 0));
        return;
      }
      if (!res.ok) throw new Error(json.error || "We could not send your request.");

      // remember it on this device so the customer can find their quote again
      try {
        const recent = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
        localStorage.setItem(
          RECENT_KEY,
          JSON.stringify(
            [{ ref: json.ref, path: json.path, occasion: data.occasion === "Something else" ? data.occasionOther : data.occasion, date: data.date, at: Date.now() }, ...recent].slice(0, 5)
          )
        );
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {}
      router.push(`${json.path}?sent=1`);
    } catch (e) {
      setFormError(e.message || "We could not send your request. Please try again.");
      setSubmitting(false);
    }
  };


useEffect(() => {
  setMinDate(todayLagos(1));
  setMaxDate(todayLagos(730)) // use the same offset your current line uses
}, []);  
  const e = visible;

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* ---------- the form ---------- */}
          <div className="lg:col-span-7">
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-small font-semibold text-ink-soft">
                Step {step + 1} of {STEPS.length}
              </p>
              <p className="text-small text-ink-soft">No payment to send a request</p>
            </div>
            <div className="mt-3 flex gap-2" aria-hidden="true">
              {STEPS.map((s, i) => (
                <span key={s} className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                  <span
                    className="block h-full origin-left rounded-full bg-beet-600"
                    style={{ transform: i <= step ? "scaleX(1)" : "scaleX(0)", transition: "transform 700ms cubic-bezier(0.22,1,0.36,1)" }}
                  />
                </span>
              ))}
            </div>

            <form
              noValidate
              onSubmit={(ev) => {
                ev.preventDefault();
                step === STEPS.length - 1 ? submit() : next();
              }}
              className="mt-8"
            >
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={step}
                  initial={{ opacity: 0, x: 28 }}
                  animate={{ opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE } }}
                  exit={{ opacity: 0, x: -28, transition: { duration: 0.18 } }}
                >
                  <h3 ref={headingRef} tabIndex={-1} className="font-display text-h2 outline-none">
                    {
                      [
                        "What are you celebrating?",
                        "When and where is it?",
                        "Which drinks interest you?",
                        "How can we reach you?",
                        "Check your request",
                      ][step]
                    }
                  </h3>

                  {/* 1. OCCASION */}
                  {step === 0 && (
                    <div className="mt-6 space-y-5">
                      <div role="group" aria-label="Occasion" className="flex flex-wrap gap-2.5">
                        {OCCASIONS.map((o) => (
                          <Chip key={o.id} selected={data.occasion === o.label} onClick={() => set({ occasion: o.label, guests: data.occasion ? data.guests : o.guests ?? data.guests })}>
                            {o.label}
                          </Chip>
                        ))}
                      </div>
                      {e("occasion") && <p id="bf-occasion" tabIndex={-1} role="alert" className="text-small font-semibold text-danger">{e("occasion")}</p>}
                      {data.occasion === "Something else" && (
                        <Field id="bf-occasionOther" label="Tell us about it" error={e("occasionOther")}>
                          <input id="bf-occasionOther" className="field" value={data.occasionOther} maxLength={60} onChange={(ev) => set({ occasionOther: ev.target.value })} aria-invalid={!!e("occasionOther")} aria-describedby={e("occasionOther") ? "bf-occasionOther-err" : undefined} placeholder="For example, a naming ceremony" />
                        </Field>
                      )}
                    </div>
                  )}

                  {/* 2. WHEN AND WHERE */}
                  {step === 1 && (
                    <div className="mt-6 space-y-6">
                      <div className="grid gap-6 sm:grid-cols-2">
                        <Field id="bf-date" label="Event date" error={e("date")} hint="Choose a date from tomorrow onwards.">
                          <input id="bf-date" type="date" className="field" min={minDate||undefined} max={maxDate||undefined} value={data.date} onChange={(ev) => set({ date: ev.target.value })} aria-invalid={!!e("date")} aria-describedby={e("date") ? "bf-date-err" : "bf-date-hint"} />
                        </Field>
                        <div>
                          <p id="bf-time-label" className="text-small font-semibold">Roughly what time?</p>
                          <div role="radiogroup" aria-labelledby="bf-time-label" className="mt-2 flex flex-wrap gap-2">
                            {WINDOWS.map(([v, l]) => (
                              <Chip key={v} role="radio" selected={data.timeWindow === v} onClick={() => set({ timeWindow: v })}>
                                {l}
                              </Chip>
                            ))}
                          </div>
                        </div>
                      </div>

                      <Field id="bf-guests" label="How many guests?" error={e("guests")}>
                        <div className="flex flex-wrap items-center gap-5">
                          <input id="bf-guests" type="number" inputMode="numeric" min={5} max={2000} className="field w-28" value={data.guests} onChange={(ev) => set({ guests: ev.target.value })} aria-invalid={!!e("guests")} aria-describedby={e("guests") ? "bf-guests-err" : undefined} />
                          <input type="range" aria-label="Guests slider" min={10} max={300} step={5} value={Math.min(300, Math.max(10, Number(data.guests) || 10))} onChange={(ev) => set({ guests: Number(ev.target.value) })} className="h-2 min-w-40 flex-1 cursor-pointer accent-beet-600" />
                        </div>
                      </Field>

                      <Field id="bf-venueArea" label="Venue area" error={e("venueArea")}>
                        <input id="bf-venueArea" list="bf-areas" className="field" value={data.venueArea} maxLength={80} onChange={(ev) => set({ venueArea: ev.target.value })} placeholder="For example, Lekki Phase 1" aria-invalid={!!e("venueArea")} aria-describedby={e("venueArea") ? "bf-venueArea-err" : undefined} autoComplete="off" />
                        <datalist id="bf-areas">{AREAS.map((a) => <option key={a} value={a} />)}</datalist>
                      </Field>
                      <Field id="bf-venueAddress" label="Venue name or address (optional)" hint="You can add the full address later.">
                        <input id="bf-venueAddress" className="field" value={data.venueAddress} maxLength={200} onChange={(ev) => set({ venueAddress: ev.target.value })} autoComplete="off" />
                      </Field>
                    </div>
                  )}

                  {/* 3. DRINKS */}
                  {step === 2 && (
                    <div className="mt-6 space-y-6">
                      <div className="space-y-5" role="group" aria-label="Drinks">
                        {MENU_CATEGORIES.map((cat) => (
                          <div key={cat.id}>
                            <p className="text-small font-semibold text-ink-soft">{cat.name}</p>
                            <div className="mt-2 flex flex-wrap gap-2.5">
                              {MENU.filter((d) => d.category === cat.id).map((d) => (
                                <Chip key={d.id} dot={BEST_SELLERS.find((b) => b.id === d.id)?.accent} selected={data.drinks.includes(d.id)} onClick={() => toggleDrink(d.id)}>
                                  {d.name}
                                </Chip>
                              ))}
                            </div>
                          </div>
                        ))}
                        <Chip selected={data.drinksSurprise} onClick={() => set({ drinksSurprise: !data.drinksSurprise })}>
                          Suggest for me
                        </Chip>
                      </div>
                      <p className="text-small text-ink-soft">Pick as many as you like. {MENU_NOTE}. We will confirm quantities in your quote.</p>
                      <Field id="bf-notes" label="Anything else we should know? (optional)" hint="For example dietary needs, how to reach the venue, or special requests.">
                        <textarea id="bf-notes" className="field min-h-32" maxLength={600} value={data.notes} onChange={(ev) => set({ notes: ev.target.value })} />
                        <p className="mt-1 text-right text-small text-ink-soft">{data.notes.length} / 600</p>
                      </Field>
                    </div>
                  )}

                  {/* 4. DETAILS */}
                  {step === 3 && (
                    <div className="mt-6 space-y-6">
                      <div className="grid gap-6 sm:grid-cols-2">
                        <Field id="bf-name" label="Your name" error={e("name")}>
                          <input id="bf-name" className="field" autoComplete="name" value={data.name} maxLength={80} onChange={(ev) => set({ name: ev.target.value })} aria-invalid={!!e("name")} aria-describedby={e("name") ? "bf-name-err" : undefined} />
                        </Field>
                        <Field id="bf-phone" label="Mobile number" error={e("phone")} hint="We will use this for your quote.">
                          <input id="bf-phone" type="tel" inputMode="tel" className="field" autoComplete="tel" value={data.phone} onChange={(ev) => set({ phone: ev.target.value })} placeholder="0801 234 5678" aria-invalid={!!e("phone")} aria-describedby={e("phone") ? "bf-phone-err" : "bf-phone-hint"} />
                        </Field>
                      </div>
                      <Field id="bf-email" label="Email (optional)" error={e("email")}>
                        <input id="bf-email" type="email" className="field" autoComplete="email" value={data.email} onChange={(ev) => set({ email: ev.target.value })} aria-invalid={!!e("email")} aria-describedby={e("email") ? "bf-email-err" : undefined} />
                      </Field>
                      <div>
                        <p id="bf-method-label" className="text-small font-semibold">Best way to reach you</p>
                        <div role="radiogroup" aria-labelledby="bf-method-label" className="mt-2 flex flex-wrap gap-2">
                          {METHODS.map(([v, l]) => (
                            <Chip key={v} role="radio" selected={data.contactMethod === v} onClick={() => set({ contactMethod: v })}>
                              {l}
                            </Chip>
                          ))}
                        </div>
                      </div>
                      {/* honeypot: hidden from people, tempting to bots */}
                      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                        <label>
                          Company
                          <input tabIndex={-1} autoComplete="off" value={data.company} onChange={(ev) => set({ company: ev.target.value })} />
                        </label>
                      </div>
                    </div>
                  )}

                  {/* 5. REVIEW */}
                  {step === 4 && (
                    <div className="mt-6">
                      <dl className="divide-y divide-ink/10 rounded-panel bg-white p-2">
                        {[
                          [0, "Occasion", data.occasion === "Something else" ? data.occasionOther : data.occasion],
                          [1, "When", `${data.date}, ${(WINDOWS.find(([v]) => v === data.timeWindow) || [])[1] || ""}`],
                          [1, "Guests", String(data.guests)],
                          [1, "Venue", [data.venueArea, data.venueAddress].filter(Boolean).join(", ")],
                          [2, "Drinks", [...data.drinks.map((d) => menuItem(d)?.name), data.drinksSurprise ? "Suggest for me" : ""].filter(Boolean).join(", ") || "Not chosen yet"],
                          [2, "Notes", data.notes || "None"],
                          [3, "Contact", [data.name, data.phone, data.email].filter(Boolean).join(" · ")],
                        ].map(([s, k, v]) => (
                          <div key={k} className="flex items-start justify-between gap-4 px-4 py-3">
                            <dt className="w-24 shrink-0 text-small text-ink-soft">{k}</dt>
                            <dd className="flex-1 font-semibold">{v}</dd>
                            <button type="button" onClick={() => go(s)} className="text-small font-semibold underline underline-offset-4">
                              Edit
                            </button>
                          </div>
                        ))}
                      </dl>
                      <p className="mt-5 text-body text-ink-soft">
                        Sending this does not book anything or take any payment. We will send you a quote, and your
                        date is only held once you accept it and pay a deposit.
                      </p>
                      {formError && <p role="alert" className="mt-4 text-small font-semibold text-danger">{formError}</p>}
                    </div>
                  )}
                </m.div>
              </AnimatePresence>

              <div className="mt-10 flex flex-wrap items-center gap-3">
                {step > 0 && (
                  <button type="button" onClick={() => go(step - 1)} className="btn btn-ghost h-12 px-6" disabled={submitting}>
                    Back
                  </button>
                )}
                <button type="submit" className="btn btn-primary h-12 px-8" disabled={submitting}>
                  {step === STEPS.length - 1 ? (submitting ? "Sending…" : "Send my request") : step === STEPS.length - 2 ? "Review" : "Next"}
                </button>
              </div>
            </form>
          </div>

          {/* ---------- the live ticket ---------- */}
          <aside aria-label="Your event brief" className="lg:sticky lg:top-28 lg:col-span-5">
            <EventTicket data={data} step={step} ready={step === STEPS.length - 1 && ok} />
          </aside>
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}