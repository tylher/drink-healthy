"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import { menuItem } from "@/data/menu";
import { formatNaira } from "@/lib/events/money";
import StatusStepper from "./StatusStepper";

/* THE CUSTOMER'S PAGE for one event request: /events/quote/[ref]/[token]
   It shows progress, the quote, and the next thing they can do, and it keeps
   itself up to date (it checks again every 20 seconds while waiting).

   Every amount shown here was calculated on the server. The browser never decides
   what to charge: it only asks the server to start a payment of "deposit" or
   "balance", and the server works out the amount from the stored quote. */

const EASE = [0.22, 1, 0.36, 1];
const ACCENT = "#8A1F45";
const WINDOWS = { morning: "Morning", afternoon: "Afternoon", evening: "Evening", "not-sure": "Time to be confirmed" };
const day = (d) => new Date(`${d}T00:00:00`).toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const stamp = (iso) => new Date(iso).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP;

function useCountUp(target, ms = 900) {
  const [v, setV] = useState(target);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setV(target);
      return;
    }
    let raf;
    let start;
    const tick = (t) => {
      start ??= t;
      const p = Math.min(1, (t - start) / ms);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

function Panel({ children, tone = "light", className = "" }) {
  return (
    <m.div
      className={`rounded-panel p-6 sm:p-8 ${tone === "dark" ? "bg-beet-950 text-pith" : "bg-white"} ${className}`}
      style={{ boxShadow: "0 24px 60px -34px rgba(59,12,29,.35)" }}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } }}
      exit={{ opacity: 0, y: -12, transition: { duration: 0.2 } }}
    >
      {children}
    </m.div>
  );
}

function Contact({ label = "Message us on WhatsApp" }) {
  if (!whatsapp) return <p className="text-body text-ink-soft">Reply to the message we sent you and we will help.</p>;
  return (
    <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-2 underline-offset-[0.4em] hover:decoration-4">
      {label}
    </a>
  );
}

/* ---------- the quote ---------- */
function QuoteCard({ view, busy, onAccept, onChanges, onDecline }) {
  const q = view.quote;
  const total = useCountUp(q.totals.total);
  const [mode, setMode] = useState("idle"); // idle | changes | decline
  const [note, setNote] = useState("");

  return (
    <Panel>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-h2">Your quote</h2>
        <p className="text-small text-ink-soft">
          Version {q.version} · valid until {day(q.validUntil)}
        </p>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[30rem] text-left">
          <thead>
            <tr className="border-b border-ink/15 text-small text-ink-soft">
              <th className="py-2 font-semibold">Item</th>
              <th className="py-2 text-right font-semibold">Qty</th>
              <th className="py-2 text-right font-semibold">Price</th>
              <th className="py-2 text-right font-semibold">Total</th>
            </tr>
          </thead>
          <tbody>
            {q.items.map((i, k) => (
              <m.tr key={k} className="border-b border-ink/10" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.1 + k * 0.08, duration: 0.4 } }}>
                <td className="py-3 pr-3">{i.description}</td>
                <td className="py-3 text-right">{i.qty}</td>
                <td className="price py-3 text-right">{formatNaira(i.unitKobo)}</td>
                <td className="price py-3 text-right">{formatNaira(i.lineKobo)}</td>
              </m.tr>
            ))}
            <tr className="border-b border-ink/10">
              <td className="py-3" colSpan={3}>Delivery to your venue</td>
              <td className="price py-3 text-right">{q.deliveryFeeKobo ? formatNaira(q.deliveryFeeKobo) : "Included"}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-small text-ink-soft">Total</p>
          <p className="price font-display text-[length:clamp(2.5rem,6vw,4rem)] leading-none" style={{ color: ACCENT }}>
            {formatNaira(total)}
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-1 text-body">
          <dt className="text-ink-soft">Deposit now ({q.depositPercent}%)</dt>
          <dd className="price text-right font-semibold">{formatNaira(q.totals.deposit)}</dd>
          <dt className="text-ink-soft">Balance before delivery</dt>
          <dd className="price text-right font-semibold">{formatNaira(q.totals.balance)}</dd>
        </dl>
      </div>

      {q.note && <p className="mt-6 rounded-card bg-rind p-4 text-body">{q.note}</p>}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary h-14 px-8" disabled={!!busy} onClick={onAccept}>
          {busy === "accept" || busy === "deposit" ? "One moment…" : `Accept and pay ${formatNaira(q.totals.deposit)} deposit`}
        </button>
        <button type="button" className="btn btn-ghost h-14 px-6" disabled={!!busy} onClick={() => setMode(mode === "changes" ? "idle" : "changes")}>
          Ask for changes
        </button>
        <button type="button" className="min-h-11 px-3 text-small font-semibold underline underline-offset-4" disabled={!!busy} onClick={() => setMode(mode === "decline" ? "idle" : "decline")}>
          Decline
        </button>
      </div>
      <p className="mt-3 text-small text-ink-soft">Your date is held once the deposit is paid. You pay the balance before delivery.</p>

      <AnimatePresence initial={false}>
        {mode === "changes" && (
          <m.div key="changes" className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}>
            <div className="pt-6">
              <label htmlFor="changes-note" className="block text-small font-semibold">What would you like changed?</label>
              <textarea id="changes-note" className="field mt-2 min-h-28" maxLength={600} value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example, add 20 more bottles of green glow, or change the delivery time" />
              <button type="button" className="btn btn-primary mt-4 h-12 px-7" disabled={!!busy || note.trim().length < 3} onClick={() => onChanges(note.trim())}>
                {busy === "changes" ? "Sending…" : "Send to us"}
              </button>
            </div>
          </m.div>
        )}
        {mode === "decline" && (
          <m.div key="decline" className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}>
            <div className="flex flex-wrap items-center gap-4 pt-6">
              <p className="text-body">Decline this quote? You can still contact us later.</p>
              <button type="button" className="btn btn-ghost h-12 px-6" disabled={!!busy} onClick={onDecline}>
                {busy === "decline" ? "One moment…" : "Yes, decline"}
              </button>
              <button type="button" className="min-h-11 px-3 text-small font-semibold underline underline-offset-4" onClick={() => setMode("idle")}>
                Keep the quote
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </Panel>
  );
}

/* ---------- pay a deposit or the balance ---------- */
function PayPanel({ view, kind, busy, paymentsInfo, onPay }) {
  const t = view.quote.totals;
  const amount = kind === "deposit" ? t.deposit - view.paidKobo : t.total - view.paidKobo;
  const isDeposit = kind === "deposit";
  return (
    <Panel tone="dark">
      <h2 className="font-display text-h2">{isDeposit ? "Pay the deposit to confirm your date" : "Your date is confirmed"}</h2>
      <p className="mt-3 max-w-[52ch] text-body-lg">
        {isDeposit
          ? "You have accepted the quote. Your date is held as soon as the deposit is paid."
          : `Your deposit has been received. The balance of ${formatNaira(t.total - view.paidKobo)} is due before delivery.`}
      </p>
      <p className="price mt-6 font-display text-[length:clamp(2.5rem,6vw,4rem)] leading-none" style={{ color: "#E0709A" }}>
        {formatNaira(amount)}
      </p>
      <p className="mt-1 text-small">{isDeposit ? "Deposit" : "Balance"}</p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        {paymentsInfo.available ? (
          <button type="button" className="btn h-14 px-8" style={{ background: "#E0709A", color: "#26060F", "--btn-fill": "#FBF6F4" }} disabled={!!busy} onClick={() => onPay(kind)}>
            {busy === kind ? "Opening secure payment…" : `Pay ${formatNaira(amount)} securely`}
          </button>
        ) : (
          <p className="text-body">Online payment is not available yet. <Contact label="Message us to arrange payment" /></p>
        )}
        <p className="text-small">Secure payment by Paystack: card, bank transfer or USSD.</p>
      </div>
    </Panel>
  );
}

function Message({ title, children, tone }) {
  return (
    <Panel tone={tone}>
      <h2 className="font-display text-h2">{title}</h2>
      <div className="mt-3 max-w-[56ch] space-y-3 text-body-lg">{children}</div>
    </Panel>
  );
}

export default function QuoteExperience({ requestRef, token, initial, payments, returnReference = "", sent = false }) {
  const [view, setView] = useState(initial);
  const [paymentsInfo, setPaymentsInfo] = useState(payments);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(sent ? "Request sent. We will send your quote on this page." : "");
  const [mockPay, setMockPay] = useState(null);
  const [confirming, setConfirming] = useState(false);

  const api = useCallback(
    async (path, { method = "POST", body } = {}) => {
      const res = await fetch(`/api/events/requests/${requestRef}${path}`, {
        method,
        headers: { "Content-Type": "application/json", "x-access-token": token },
        body: body ? JSON.stringify(body) : undefined,
        cache: "no-store",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong. Please try again.");
      return json;
    },
    [requestRef, token]
  );

  // If the server hands the page newer data (for example after router.refresh()), use it
  useEffect(() => {
    setView((cur) => (initial.updatedAt > cur.updatedAt ? initial : cur));
  }, [initial]);

  /* ----- coming back from Paystack: confirm the payment with the server ----- */
  useEffect(() => {
    if (!returnReference) return;
    let stop = false;
    (async () => {
      setConfirming(true);
      for (let i = 0; i < 8 && !stop; i++) {
        try {
          const r = await api("/verify", { body: { reference: returnReference } });
          setView(r.view);
          if (r.settled) {
            setNotice("Payment received. Thank you!");
            break;
          }
        } catch (e) {
          setError(e.message);
          break;
        }
        await new Promise((res) => setTimeout(res, 2500));
      }
      if (!stop) {
        setConfirming(false);
        window.history.replaceState(null, "", window.location.pathname);
      }
    })();
    return () => {
      stop = true;
    };
  }, [returnReference, api]);

  /* ----- keep the page fresh while we wait for the business ----- */
  useEffect(() => {
    if (!["requested", "changes_requested", "quoted"].includes(view.status)) return;
    const id = setInterval(async () => {
      if (document.hidden) return;
      try {
        const r = await api("", { method: "GET" });
        setView(r.view);
        setPaymentsInfo(r.payments);
      } catch {}
    }, 20000);
    return () => clearInterval(id);
  }, [view.status, api]);

  const run = async (name, fn) => {
    setBusy(name);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  };

  const startPay = (kind) =>
    run(kind, async () => {
      const r = await api("/pay", { body: { kind } });
      if (r.mock) setMockPay({ reference: r.reference, kind, amountKobo: r.amountKobo });
      else if (r.url) window.location.assign(r.url);
    });

  const accept = () =>
    run("accept", async () => {
      const r = await api("/actions", { body: { action: "accept" } });
      setView(r.view);
      await startPay("deposit");
    });

  const changes = (note) =>
    run("changes", async () => {
      const r = await api("/actions", { body: { action: "changes", note } });
      setView(r.view);
      setNotice("Thank you. We will send you an updated quote.");
    });

  const decline = () =>
    run("decline", async () => {
      const r = await api("/actions", { body: { action: "decline" } });
      setView(r.view);
    });

  const simulate = () =>
    run("mock", async () => {
      const r = await api("/verify", { body: { reference: mockPay.reference } });
      setView(r.view);
      setMockPay(null);
      setNotice("Test payment recorded. No money moved.");
    });

  const rq = view.request;
  const occasion = rq.occasion === "Something else" ? rq.occasionOther || "event" : rq.occasion.toLowerCase();
  const drinks = rq.drinks.map((d) => menuItem(d)?.name).filter(Boolean);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div className="wrap pb-28 pt-32 lg:pt-40">
          <p className="text-small font-semibold text-ink-soft">
            Your event request <span className="price ml-2 rounded-full bg-rind px-3 py-1">{view.ref}</span>
          </p>
          <h1 className="mt-3 font-display text-h1">
            Your {occasion}, {day(rq.date).split(",")[1]?.trim() ?? day(rq.date)}
          </h1>
          <p className="mt-2 text-body-lg text-ink-soft">
            {rq.guests} guests · {rq.venueArea}
          </p>

          <div role="status" aria-live="polite" className="mt-6 min-h-6">
            {confirming && <p className="font-semibold" style={{ color: ACCENT }}>Confirming your payment…</p>}
            {!confirming && notice && <p className="font-semibold" style={{ color: ACCENT }}>{notice}</p>}
          </div>
          {error && <p role="alert" className="mt-2 font-semibold text-danger">{error}</p>}

          <div className="mt-8 rounded-panel bg-white p-6 sm:p-8" style={{ boxShadow: "0 24px 60px -34px rgba(59,12,29,.3)" }}>
            <StatusStepper reached={view.stage} accent={ACCENT} />
          </div>

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <AnimatePresence mode="wait" initial={false}>
                <m.div key={view.status + (view.quote?.version ?? 0)} exit={{ opacity: 0 }}>
                  {view.status === "requested" && (
                    <Message title="We are preparing your quote">
                      <p>Thank you, {rq.name.split(" ")[0]}. We have your request and we are working out the drinks and delivery for your {occasion}.</p>
                      <p>Your quote will appear on this page. Keep this page, or come back with the link we send you.</p>
                    </Message>
                  )}
                  {view.status === "changes_requested" && (
                    <Message title="We are updating your quote">
                      <p>You asked: <span className="font-semibold">{view.changesNote}</span></p>
                      <p>We will send you an updated quote on this page.</p>
                    </Message>
                  )}
                  {view.status === "quoted" && view.quote && (
                    <QuoteCard view={view} busy={busy} onAccept={accept} onChanges={changes} onDecline={decline} />
                  )}
                  {view.status === "accepted" && view.quote && (
                    <PayPanel view={view} kind="deposit" busy={busy} paymentsInfo={paymentsInfo} onPay={startPay} />
                  )}
                  {view.status === "deposit_paid" && view.quote && (
                    <PayPanel view={view} kind="balance" busy={busy} paymentsInfo={paymentsInfo} onPay={startPay} />
                  )}
                  {view.status === "paid_in_full" && (
                    <Message title="Everything is paid" tone="dark">
                      <p>Thank you. Your order for {day(rq.date)} is fully paid. We will bring it to your venue on the day.</p>
                    </Message>
                  )}
                  {view.status === "delivered" && (
                    <Message title="Delivered. Thank you!" tone="dark">
                      <p>We hope your {occasion} was wonderful. We would love to serve you again.</p>
                    </Message>
                  )}
                  {(view.status === "expired" || view.status === "declined") && (
                    <Message title={view.status === "expired" ? "This quote has expired" : "You declined this quote"}>
                      <p>{view.status === "expired" ? "Quotes are valid for a limited time. We can send you an updated one." : "If you change your mind, we can send you a new quote."}</p>
                      <Contact />
                    </Message>
                  )}
                  {view.status === "cancelled" && (
                    <Message title="This request was cancelled">
                      <p>If this is a mistake, please contact us.</p>
                      <Contact />
                    </Message>
                  )}
                </m.div>
              </AnimatePresence>

              {/* test mode: no real money moves */}
              <AnimatePresence>
                {mockPay && (
                  <Panel key={mockPay.reference} tone="light" className="mt-6 border-2 border-dashed border-ink/30">
                    <p className="text-small font-semibold" style={{ color: ACCENT }}>Test mode</p>
                    <p className="mt-2 text-body-lg">Online payments are simulated here, so no money moves. Pretend to pay {formatNaira(mockPay.amountKobo)}?</p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <button type="button" className="btn btn-primary h-12 px-7" disabled={busy === "mock"} onClick={simulate}>
                        {busy === "mock" ? "One moment…" : "Simulate successful payment"}
                      </button>
                      <button type="button" className="btn btn-ghost h-12 px-6" onClick={() => setMockPay(null)}>
                        Cancel
                      </button>
                    </div>
                  </Panel>
                )}
              </AnimatePresence>
            </div>

            {/* details and activity */}
            <aside className="space-y-6 lg:col-span-4">
              <section className="rounded-panel bg-white p-6" style={{ boxShadow: "0 24px 60px -34px rgba(59,12,29,.3)" }}>
                <h2 className="font-display text-h3">Your details</h2>
                <dl className="mt-4 space-y-3 text-body">
                  {[
                    ["Occasion", rq.occasion === "Something else" ? rq.occasionOther : rq.occasion],
                    ["Date", `${day(rq.date)}, ${WINDOWS[rq.timeWindow]}`],
                    ["Guests", String(rq.guests)],
                    ["Venue", [rq.venueArea, rq.venueAddress].filter(Boolean).join(", ")],
                    ["Drinks", [...drinks, rq.drinksSurprise ? "Suggest for me" : ""].filter(Boolean).join(", ") || "To be agreed"],
                    ...(rq.notes ? [["Notes", rq.notes]] : []),
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-small text-ink-soft">{k}</dt>
                      <dd className="font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="rounded-panel bg-white p-6" style={{ boxShadow: "0 24px 60px -34px rgba(59,12,29,.3)" }}>
                <h2 className="font-display text-h3">Activity</h2>
                <ol className="mt-4 space-y-3">
                  {[...view.history].reverse().map((h, i) => (
                    <li key={i} className="flex justify-between gap-4 text-body">
                      <span className="font-semibold">{h.label}</span>
                      <span className="text-small text-ink-soft">{stamp(h.at)}</span>
                    </li>
                  ))}
                </ol>
                {view.payments.length > 0 && (
                  <>
                    <h3 className="mt-6 text-small font-semibold text-ink-soft">Payments received</h3>
                    <ul className="mt-2 space-y-1">
                      {view.payments.map((p, i) => (
                        <li key={i} className="flex justify-between text-body">
                          <span className="capitalize">{p.kind === "offline" ? "Payment" : p.kind}</span>
                          <span className="price font-semibold">{formatNaira(p.amountKobo)}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            </aside>
          </div>
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}