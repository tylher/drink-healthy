import crypto from "node:crypto";

/* PAYSTACK, server side only. The secret key never reaches the browser.

   TEST MODE WITHOUT KEYS: if PAYSTACK_SECRET_KEY is not set, payments are
   simulated (no money moves) so the whole flow can be demoed. That shortcut is only
   allowed when NODE_ENV is not "production", or when ALLOW_MOCK_PAYMENTS=true is set
   on purpose (for a pitch demo). In production without keys, payments are refused
   instead of silently marked as paid. */

const BASE = "https://api.paystack.co";

export const isLive = () => Boolean(process.env.PAYSTACK_SECRET_KEY);
export const mockAllowed = () =>
  !isLive() && (process.env.NODE_ENV !== "production" || process.env.ALLOW_MOCK_PAYMENTS === "true");
export const paymentsAvailable = () => isLive() || mockAllowed();

async function call(path, init = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.status === false) throw new Error(json.message || `Paystack error ${res.status}`);
  return json.data;
}

/* Start a payment. Amounts are in kobo. Returns where to send the customer. */
export async function initialize({ email, amountKobo, reference, callbackUrl, metadata }) {
  if (!isLive()) return { mock: true, url: null };
  const data = await call("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({ email, amount: amountKobo, currency: "NGN", reference, callback_url: callbackUrl, metadata }),
  });
  return { mock: false, url: data.authorization_url };
}

/* Ask Paystack what really happened to a reference. Never trust the browser. */
export async function verify(reference) {
  const d = await call(`/transaction/verify/${encodeURIComponent(reference)}`);
  return { status: d.status, amountKobo: d.amount, currency: d.currency, paidAt: d.paid_at, metadata: d.metadata };
}

/* Paystack signs each webhook with HMAC SHA512 of the raw body */
export function validSignature(rawBody, signature) {
  if (!isLive() || !signature) return false;
  const expected = crypto.createHmac("sha512", process.env.PAYSTACK_SECRET_KEY).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Paystack needs an email. Not everyone gives one, so fall back to a placeholder.
export const payerEmail = (request, ref) =>
  request.email || `${ref.toLowerCase()}@${process.env.PAYSTACK_FALLBACK_EMAIL_DOMAIN || "drinkhealthy.example"}`;