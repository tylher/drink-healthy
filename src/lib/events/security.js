import crypto from "node:crypto";

/* References are public (they appear in links and on Paystack receipts).
   The access token is the secret that lets a customer open their own quote. */
export const newRef = () => "DHE-" + crypto.randomBytes(4).toString("hex").toUpperCase();
export const newToken = () => crypto.randomBytes(24).toString("base64url");
export const hashToken = (t) => crypto.createHash("sha256").update(String(t)).digest("hex");

export function tokenMatches(token, hash) {
  if (!token || !hash) return false;
  const a = Buffer.from(hashToken(token));
  const b = Buffer.from(hash);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function safeEqual(a, b) {
  const x = Buffer.from(String(a ?? ""));
  const y = Buffer.from(String(b ?? ""));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

/* A small in-memory limiter. Fine for one server. On several servers or serverless,
   move this to Redis (or the Spring Boot API). */
const hits = new Map();
export function rateLimit(key, { limit, windowMs }) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

export const clientIp = (req) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";