import { quoteTotals } from "./money";
import { todayLagos } from "./validate";

/* THE LIFE OF AN EVENT REQUEST

   requested ──▶ quoted ──▶ accepted ──▶ deposit_paid ──▶ paid_in_full ──▶ delivered
        │          │  ▲         │
        │          │  └─ changes_requested (customer asks for changes, we re-quote)
        │          ├──▶ declined / expired (a new quote reopens it)
        └──────────┴──▶ cancelled (from any state before delivery)

   Every change of state goes through move(), so an invalid jump is impossible
   whoever asks for it (customer, admin or Paystack). */

export const STATUS = {
  REQUESTED: "requested",
  CHANGES: "changes_requested",
  QUOTED: "quoted",
  ACCEPTED: "accepted",
  DEPOSIT_PAID: "deposit_paid",
  PAID: "paid_in_full",
  DELIVERED: "delivered",
  DECLINED: "declined",
  EXPIRED: "expired",
  CANCELLED: "cancelled",
};

export const LABELS = {
  requested: "Request received",
  changes_requested: "Changes requested",
  quoted: "Quote ready",
  accepted: "Quote accepted",
  deposit_paid: "Date confirmed",
  paid_in_full: "Paid in full",
  delivered: "Delivered",
  declined: "Quote declined",
  expired: "Quote expired",
  cancelled: "Cancelled",
};

const MOVES = {
  requested: ["quoted", "cancelled"],
  changes_requested: ["quoted", "cancelled"],
  quoted: ["accepted", "changes_requested", "declined", "expired", "quoted", "cancelled"],
  accepted: ["deposit_paid", "paid_in_full", "quoted", "cancelled"],
  deposit_paid: ["paid_in_full", "cancelled"],
  paid_in_full: ["delivered", "cancelled"],
  declined: ["quoted", "cancelled"],
  expired: ["quoted", "cancelled"],
  delivered: [],
  cancelled: [],
};

// How far along the customer-facing progress bar each status sits (0 to 5)
const STAGE = {
  requested: 1,
  changes_requested: 1,
  quoted: 2,
  accepted: 2,
  declined: 2,
  expired: 2,
  deposit_paid: 3,
  paid_in_full: 4,
  delivered: 5,
  cancelled: 0,
};

export class WorkflowError extends Error {
  constructor(message, status = 409) {
    super(message);
    this.status = status;
  }
}

const nowISO = () => new Date().toISOString();

export function move(record, to, note = "") {
  if (!MOVES[record.status]?.includes(to)) {
    throw new WorkflowError(`This request cannot move from "${record.status}" to "${to}".`);
  }
  record.status = to;
  record.updatedAt = nowISO();
  record.history.push({ at: record.updatedAt, status: to, note });
}

export const paidKobo = (r) => r.payments.filter((p) => p.status === "success").reduce((s, p) => s + p.amountKobo, 0);
export const totalsOf = (r) => (r.quote ? quoteTotals(r.quote) : null);
export const isExpired = (r, today = todayLagos()) => r.status === "quoted" && !!r.quote && r.quote.validUntil < today;

/* ---------- actions ---------- */

export function sendQuote(record, quote) {
  if (paidKobo(record) > 0) throw new WorkflowError("Money has already been received, so this quote cannot be replaced.");
  record.quote = { ...quote, version: (record.quote?.version ?? 0) + 1, sentAt: nowISO() };
  record.changesNote = "";
  move(record, "quoted", `Quote version ${record.quote.version} sent`);
}

export function acceptQuote(record) {
  if (record.status !== "quoted") throw new WorkflowError("There is no open quote to accept.");
  if (isExpired(record)) throw new WorkflowError("This quote has expired. Ask us for an updated one.");
  move(record, "accepted", "Customer accepted the quote");
}

export function requestChanges(record, note) {
  if (record.status !== "quoted") throw new WorkflowError("There is no open quote to change.");
  record.changesNote = note;
  move(record, "changes_requested", note);
}

export function declineQuote(record, note = "") {
  if (record.status !== "quoted") throw new WorkflowError("There is no open quote to decline.");
  move(record, "declined", note);
}

export function cancelRequest(record, note = "") {
  move(record, "cancelled", note);
}

export function markDelivered(record) {
  move(record, "delivered", "Delivered");
}

/* A payment is created as "pending" before the customer is sent to Paystack.
   The amount is decided here, on the server, never by the browser. */
export function beginPayment(record, kind, reference) {
  const totals = totalsOf(record);
  if (!totals) throw new WorkflowError("There is no quote to pay.");
  const paid = paidKobo(record);
  let amountKobo;
  if (kind === "deposit") {
    if (record.status !== "accepted") throw new WorkflowError("Accept the quote before paying the deposit.");
    amountKobo = totals.deposit - paid;
  } else if (kind === "balance") {
    if (record.status !== "deposit_paid") throw new WorkflowError("The balance can be paid once the deposit has been received.");
    amountKobo = totals.total - paid;
  } else {
    throw new WorkflowError("Unknown payment type.", 400);
  }
  if (amountKobo <= 0) throw new WorkflowError("Nothing is due for this payment.");
  const payment = { reference, kind, method: "paystack", amountKobo, status: "pending", createdAt: nowISO(), paidAt: null, note: "" };
  record.payments.push(payment);
  return payment;
}

// After money arrives, move the request to whichever state the total paid so far means
function applyPaidState(record) {
  const totals = totalsOf(record);
  if (!totals) return;
  const paid = paidKobo(record);
  if (paid >= totals.total && record.status !== "paid_in_full" && record.status !== "delivered") {
    if (record.status === "quoted") move(record, "accepted", "Accepted with payment");
    move(record, "paid_in_full", "Paid in full");
  } else if (paid >= totals.deposit && (record.status === "accepted" || record.status === "quoted")) {
    if (record.status === "quoted") move(record, "accepted", "Accepted with payment");
    move(record, "deposit_paid", "Deposit received");
  }
}

/* Safe to call many times for the same reference (the webhook, the return page and
   the verify call can all arrive, in any order). */
export function settlePayment(record, reference, { amountKobo, paidAt = nowISO() }) {
  const p = record.payments.find((x) => x.reference === reference);
  if (!p) return { changed: false, reason: "unknown_reference" };
  if (p.status === "success") return { changed: false, reason: "already_settled" };
  if (amountKobo !== p.amountKobo) {
    p.status = "failed";
    p.note = `Amount mismatch: expected ${p.amountKobo}, received ${amountKobo}`;
    return { changed: true, reason: "amount_mismatch" };
  }
  p.status = "success";
  p.paidAt = paidAt;
  applyPaidState(record);
  return { changed: true, reason: "settled" };
}

// A payment made outside Paystack (bank transfer, cash), recorded by the business
export function recordOfflinePayment(record, amountKobo, note = "") {
  if (!record.quote) throw new WorkflowError("There is no quote yet.");
  if (!Number.isInteger(amountKobo) || amountKobo <= 0) throw new WorkflowError("Enter a valid amount.", 400);
  record.payments.push({
    reference: `OFFLINE-${Date.now().toString(36).toUpperCase()}`,
    kind: "offline",
    method: "offline",
    amountKobo,
    status: "success",
    createdAt: nowISO(),
    paidAt: nowISO(),
    note,
  });
  applyPaidState(record);
}

/* ---------- what each audience may see ---------- */

export function publicView(record, today = todayLagos()) {
  const expired = isExpired(record, today);
  const status = expired ? "expired" : record.status;
  const totals = totalsOf(record);
  return {
    ref: record.ref,
    status,
    label: LABELS[status],
    stage: STAGE[status],
    expired,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    request: record.request,
    changesNote: record.changesNote || "",
    quote: record.quote
      ? {
          version: record.quote.version,
          items: record.quote.items.map((i) => ({ ...i, lineKobo: i.qty * i.unitKobo })),
          deliveryFeeKobo: record.quote.deliveryFeeKobo,
          depositPercent: record.quote.depositPercent,
          validUntil: record.quote.validUntil,
          note: record.quote.note,
          sentAt: record.quote.sentAt,
          totals,
        }
      : null,
    paidKobo: paidKobo(record),
    payments: record.payments
      .filter((p) => p.status === "success")
      .map(({ kind, amountKobo, paidAt }) => ({ kind, amountKobo, paidAt })),
    history: record.history.map((h) => ({
      at: h.at,
      status: h.status,
      label: LABELS[h.status],
      note: h.status === "changes_requested" ? h.note : "",
    })),
  };
}

export function adminView(record) {
  const { tokenHash, accessToken, ...rest } = record;
  return {
    ...rest,
    totals: totalsOf(record),
    paidKobo: paidKobo(record),
    label: LABELS[record.status],
    customerPath: accessToken ? `/events/quote/${record.ref}/${accessToken}` : null,
  };
}