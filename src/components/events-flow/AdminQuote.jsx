"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { menuItem } from "@/data/menu";
import { formatNaira, quoteTotals } from "@/lib/events/money";
import { todayLagos } from "@/lib/events/validate";

/* One request, for the business: what the customer asked for, the quote builder,
   payments, and the actions that move the booking forward.
   Protected by middleware.js. Prices are typed in naira and sent to the server,
   which converts them to kobo and calculates every total itself. */

const dateLong = (d) => new Date(`${d}T00:00:00`).toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const stamp = (iso) => new Date(iso).toLocaleString("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const WINDOWS = { morning: "Morning", afternoon: "Afternoon", evening: "Evening", "not-sure": "Time to be confirmed" };

const blankLine = () => ({ description: "", qty: "", unitNaira: "" });

function initialQuote(rec) {
  if (rec.quote) {
    return {
      items: rec.quote.items.map((i) => ({ description: i.description, qty: String(i.qty), unitNaira: String(i.unitKobo / 100) })),
      deliveryFeeNaira: String((rec.quote.deliveryFeeKobo || 0) / 100),
      depositPercent: String(rec.quote.depositPercent),
      validUntil: rec.quote.validUntil >= todayLagos(0) ? rec.quote.validUntil : todayLagos(7),
      note: rec.quote.note || "",
    };
  }
  // One line per drink they asked for, already priced from the menu. The business only adds quantities.
  const lines = rec.request.drinks.map((d) => {
    const b = menuItem(d);
    return { description: b ? `${b.name} ${b.size}` : d, qty: "", unitNaira: b ? String(b.priceValue) : "" };
  });
  return {
    items: lines.length ? lines : [blankLine()],
    deliveryFeeNaira: "",
    depositPercent: "50",
    validUntil: todayLagos(7),
    note: "",
  };
}

export default function AdminQuote({ requestRef }) {
  const [rec, setRec] = useState(null);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState("");
  const [fatal, setFatal] = useState("");
  const [pay, setPay] = useState({ amount: "", note: "" });
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/events/${requestRef}`, { cache: "no-store" });
    if (!res.ok) return setFatal("Request not found.");
    const { request } = await res.json();
    setRec(request);
    setForm((f) => f ?? initialQuote(request));
  }, [requestRef]);
  useEffect(() => {
    load();
  }, [load]);

  const totals = useMemo(() => {
    if (!form) return null;
    return quoteTotals({
      items: form.items.map((i) => ({ qty: Number(i.qty) || 0, unitKobo: Math.round((Number(i.unitNaira) || 0) * 100) })),
      deliveryFeeKobo: Math.round((Number(form.deliveryFeeNaira) || 0) * 100),
      depositPercent: Number(form.depositPercent) || 0,
    });
  }, [form]);

  const act = async (action, extra = {}) => {
    setBusy(action);
    setMessage("");
    setErrors({});
    try {
      const res = await fetch(`/api/admin/events/${requestRef}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...extra }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (json.errors) setErrors(json.errors);
        throw new Error(json.error || "That did not work.");
      }
      setRec(json.request);
      return json.request;
    } catch (e) {
      setMessage(e.message);
      return null;
    } finally {
      setBusy(null);
    }
  };

  if (fatal) return <div className="wrap pt-32"><p className="font-semibold text-danger">{fatal}</p><Link href="/admin/events" className="underline">Back to requests</Link></div>;
  if (!rec || !form) return <div className="wrap pt-32 text-ink-soft">Loading…</div>;

  const r = rec.request;
  const setItem = (k, patch) => setForm((f) => ({ ...f, items: f.items.map((it, i) => (i === k ? { ...it, ...patch } : it)) }));
  const canQuote = ["requested", "changes_requested", "quoted", "accepted", "declined", "expired"].includes(rec.status) && rec.paidKobo === 0;
  const link = rec.customerPath ? `${window.location.origin}${rec.customerPath}` : "";
  const waText = `Hello ${r.name.split(" ")[0]}, your Drink Healthy quote is ready: ${link}`;
  const err = (k) => errors[k];

  const send = async () => {
    const out = await act("send_quote", {
      quote: { items: form.items, deliveryFeeNaira: form.deliveryFeeNaira, depositPercent: form.depositPercent, validUntil: form.validUntil, note: form.note },
    });
    if (out) setMessage("Quote sent. Share the link with the customer below.");
  };

  return (
    <div className="wrap pb-28 pt-28">
      <Link href="/admin/events" className="text-small font-semibold underline underline-offset-4">← All requests</Link>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="font-display text-h1">{r.name}</h1>
        <span className="rounded-full bg-rind px-4 py-1.5 font-semibold">{rec.label}</span>
      </div>
      <p className="mt-1 text-ink-soft"><span className="price">{rec.ref}</span> · {r.phone}{r.email ? ` · ${r.email}` : ""} · prefers {r.contactMethod}</p>

      {message && <p role="status" className="mt-5 font-semibold text-beet-600">{message}</p>}

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {/* the request */}
          <section className="rounded-panel bg-white p-6">
            <h2 className="font-display text-h3">What they asked for</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {[
                ["Occasion", r.occasion === "Something else" ? r.occasionOther : r.occasion],
                ["Date", `${dateLong(r.date)} · ${WINDOWS[r.timeWindow]}`],
                ["Guests", r.guests],
                ["Venue", [r.venueArea, r.venueAddress].filter(Boolean).join(", ")],
                ["Drinks", [...r.drinks.map((d) => menuItem(d)?.name ?? d), r.drinksSurprise ? "Suggest for me" : ""].filter(Boolean).join(", ") || "Not chosen"],
                ["Notes", r.notes || "None"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-small text-ink-soft">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            {rec.changesNote && <p className="mt-5 rounded-card bg-rind p-4"><span className="font-semibold">Change request:</span> {rec.changesNote}</p>}
          </section>

          {/* the quote builder */}
          {canQuote && (
            <section className="rounded-panel bg-white p-6">
              <h2 className="font-display text-h3">{rec.quote ? `Update the quote (version ${rec.quote.version + 1})` : "Build the quote"}</h2>
              {err("items") && <p role="alert" className="mt-2 text-small font-semibold text-danger">{err("items")}</p>}

              <div className="mt-5 space-y-3">
                <div className="hidden grid-cols-[1fr_5rem_8rem_8rem_2rem] gap-3 px-1 text-small text-ink-soft sm:grid">
                  <span>Item</span><span>Qty</span><span>Price (₦)</span><span className="text-right">Line total</span><span />
                </div>
                {form.items.map((it, k) => (
                  <div key={k} className="grid gap-3 sm:grid-cols-[1fr_5rem_8rem_8rem_2rem] sm:items-center">
                    <input aria-label={`Item ${k + 1} description`} className="field" placeholder="Description" value={it.description} onChange={(e) => setItem(k, { description: e.target.value })} aria-invalid={!!err(`items.${k}.description`)} />
                    <input aria-label={`Item ${k + 1} quantity`} className="field" inputMode="numeric" placeholder="Qty" value={it.qty} onChange={(e) => setItem(k, { qty: e.target.value })} aria-invalid={!!err(`items.${k}.qty`)} />
                    <input aria-label={`Item ${k + 1} price in naira`} className="field" inputMode="decimal" placeholder="Price" value={it.unitNaira} onChange={(e) => setItem(k, { unitNaira: e.target.value })} aria-invalid={!!err(`items.${k}.unit`)} />
                    <span className="price text-right font-semibold">{formatNaira(Math.round((Number(it.qty) || 0) * (Number(it.unitNaira) || 0) * 100))}</span>
                    <button type="button" aria-label={`Remove item ${k + 1}`} className="grid size-8 place-items-center rounded-full border border-ink/20" onClick={() => setForm((f) => ({ ...f, items: f.items.length > 1 ? f.items.filter((_, i) => i !== k) : f.items }))}>×</button>
                  </div>
                ))}
                <button type="button" className="min-h-11 text-small font-semibold underline underline-offset-4" onClick={() => setForm((f) => ({ ...f, items: [...f.items, blankLine()] }))}>+ Add a line</button>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <label className="block text-small font-semibold">Delivery fee (₦)
                  <input className="field mt-2" inputMode="decimal" value={form.deliveryFeeNaira} onChange={(e) => setForm({ ...form, deliveryFeeNaira: e.target.value })} aria-invalid={!!err("deliveryFee")} />
                </label>
                <label className="block text-small font-semibold">Deposit (%)
                  <input className="field mt-2" inputMode="numeric" value={form.depositPercent} onChange={(e) => setForm({ ...form, depositPercent: e.target.value })} aria-invalid={!!err("depositPercent")} />
                  {err("depositPercent") && <span role="alert" className="mt-1 block font-semibold text-danger">{err("depositPercent")}</span>}
                </label>
                <label className="block text-small font-semibold">Valid until
                  <input type="date" className="field mt-2" min={todayLagos(0)} max={todayLagos(90)} value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} aria-invalid={!!err("validUntil")} />
                  {err("validUntil") && <span role="alert" className="mt-1 block font-semibold text-danger">{err("validUntil")}</span>}
                </label>
              </div>
              <label className="mt-4 block text-small font-semibold">Note to the customer (optional)
                <textarea className="field mt-2 min-h-24" maxLength={600} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
              </label>

              <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-ink/10 pt-5">
                <dl className="grid grid-cols-2 gap-x-8 gap-y-1">
                  <dt className="text-ink-soft">Total</dt><dd className="price text-right text-[1.25rem] font-bold">{formatNaira(totals.total)}</dd>
                  <dt className="text-ink-soft">Deposit</dt><dd className="price text-right font-semibold">{formatNaira(totals.deposit)}</dd>
                  <dt className="text-ink-soft">Balance</dt><dd className="price text-right font-semibold">{formatNaira(totals.balance)}</dd>
                </dl>
                <button type="button" className="btn btn-primary h-14 px-8" disabled={!!busy} onClick={send}>
                  {busy === "send_quote" ? "Sending…" : rec.quote ? "Send updated quote" : "Send quote"}
                </button>
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-8 lg:col-span-4">
          {/* the customer's link */}
          {rec.customerPath && (
            <section className="rounded-panel bg-beet-950 p-6 text-pith">
              <h2 className="font-display text-h3">Customer link</h2>
              <p className="mt-2 text-small">Anyone with this link can see this request. Share it only with the customer.</p>
              <p className="mt-3 break-all rounded-card bg-pith/10 p-3 text-small">{link}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" className="btn h-11 px-5" style={{ background: "#E0709A", color: "#26060F", "--btn-fill": "#FBF6F4" }} onClick={async () => { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1600); }}>
                  {copied ? "Copied" : "Copy link"}
                </button>
                <a className="btn btn-ghost h-11 px-5" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${r.phone.replace("+", "")}?text=${encodeURIComponent(waText)}`}>WhatsApp</a>
                <a className="min-h-11 content-center text-small font-semibold underline underline-offset-4" target="_blank" rel="noopener noreferrer" href={rec.customerPath}>Open</a>
              </div>
            </section>
          )}

          {/* money */}
          {rec.totals && (
            <section className="rounded-panel bg-white p-6">
              <h2 className="font-display text-h3">Payments</h2>
              <dl className="mt-3 grid grid-cols-2 gap-y-1">
                <dt className="text-ink-soft">Total</dt><dd className="price text-right font-semibold">{formatNaira(rec.totals.total)}</dd>
                <dt className="text-ink-soft">Received</dt><dd className="price text-right font-semibold">{formatNaira(rec.paidKobo)}</dd>
                <dt className="text-ink-soft">Outstanding</dt><dd className="price text-right font-semibold">{formatNaira(Math.max(0, rec.totals.total - rec.paidKobo))}</dd>
              </dl>
              <ul className="mt-4 space-y-1 border-t border-ink/10 pt-3 text-small">
                {rec.payments.map((p) => (
                  <li key={p.reference} className="flex justify-between gap-3">
                    <span>{p.kind} · {p.status}{p.method === "offline" ? " (recorded)" : ""}</span>
                    <span className="price font-semibold">{formatNaira(p.amountKobo)}</span>
                  </li>
                ))}
                {!rec.payments.length && <li className="text-ink-soft">No payments yet.</li>}
              </ul>

              {["accepted", "quoted", "deposit_paid"].includes(rec.status) && (
                <div className="mt-5 border-t border-ink/10 pt-4">
                  <p className="text-small font-semibold">Record a bank transfer or cash payment</p>
                  <div className="mt-2 flex gap-2">
                    <input aria-label="Amount in naira" className="field w-32" inputMode="decimal" placeholder="Amount ₦" value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} />
                    <input aria-label="Note" className="field flex-1" placeholder="Note" value={pay.note} onChange={(e) => setPay({ ...pay, note: e.target.value })} />
                  </div>
                  <button type="button" className="btn btn-ghost mt-3 h-11 px-5" disabled={!!busy || !pay.amount} onClick={async () => { const ok = await act("record_payment", { amountNaira: pay.amount, note: pay.note }); if (ok) setPay({ amount: "", note: "" }); }}>
                    Record payment
                  </button>
                </div>
              )}
            </section>
          )}

          {/* actions */}
          <section className="rounded-panel bg-white p-6">
            <h2 className="font-display text-h3">Actions</h2>
            <div className="mt-4 flex flex-col gap-3">
              {rec.status === "paid_in_full" && (
                <button type="button" className="btn btn-primary h-12 px-6" disabled={!!busy} onClick={() => act("mark_delivered")}>Mark as delivered</button>
              )}
              {!["delivered", "cancelled"].includes(rec.status) && (
                <button type="button" className="btn btn-ghost h-12 px-6" disabled={!!busy} onClick={() => { if (window.confirm("Cancel this request? Any refund must be handled separately.")) act("cancel", { note: "Cancelled by the business" }); }}>
                  Cancel request
                </button>
              )}
              {["delivered", "cancelled"].includes(rec.status) && <p className="text-ink-soft">This request is closed.</p>}
            </div>
          </section>

          <section className="rounded-panel bg-white p-6">
            <h2 className="font-display text-h3">History</h2>
            <ol className="mt-3 space-y-2 text-small">
              {[...rec.history].reverse().map((h, i) => (
                <li key={i} className="flex justify-between gap-3"><span className="font-semibold">{h.note || h.status}</span><span className="text-ink-soft">{stamp(h.at)}</span></li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}