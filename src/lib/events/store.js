import { promises as fs } from "node:fs";
import path from "node:path";
import { newRef, newToken, hashToken } from "./security";

/* DEVELOPMENT STORE: one JSON file at .data/events.json (add .data to .gitignore).
   Writes are queued so two requests cannot corrupt the file.

   This is the only file that knows where data lives. To use your Spring Boot API
   or a database, keep these exports and change what is inside them:
     createRequest, getRequest, listRequests, updateRequest, findByPaymentReference
   A serverless host (Vercel) has no writable disk that lasts, so use a real
   database or the Spring Boot API there. */

// EVENTS_DATA_FILE lets tests (or a mounted volume on a server) choose where the file lives
const FILE = process.env.EVENTS_DATA_FILE || path.join(process.cwd(), ".data", "events.json");
let chain = Promise.resolve();

async function read() {
  try {
    return JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ FILE, "utf8"));
  } catch {
    return { requests: {} };
  }
}

async function write(db) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, FILE);
}

// Run a change on the database, one at a time, and save it
function withDb(mutator) {
  const run = async () => {
    const db = await read();
    const result = await mutator(db);
    await write(db);
    return result;
  };
  const p = chain.then(run, run);
  chain = p.catch(() => {});
  return p;
}

export function createRequest(requestValue) {
  return withDb((db) => {
    let ref = newRef();
    while (db.requests[ref]) ref = newRef();
    const token = newToken();
    const now = new Date().toISOString();
    const record = {
      ref,
      tokenHash: hashToken(token),
      // The raw token is kept so the business can copy the customer's link from the
      // admin screen. It is never sent to customers or returned by the public API.
      accessToken: token,
      status: "requested",
      createdAt: now,
      updatedAt: now,
      request: requestValue,
      quote: null,
      changesNote: "",
      payments: [],
      history: [{ at: now, status: "requested", note: "Request received" }],
    };
    db.requests[ref] = record;
    return { record, token };
  });
}

export async function getRequest(ref) {
  return (await read()).requests[ref] ?? null;
}

export async function listRequests() {
  return Object.values((await read()).requests).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// Load a request, let `fn` change it (it may throw), save it, and return it
export function updateRequest(ref, fn) {
  return withDb(async (db) => {
    const record = db.requests[ref];
    if (!record) return null;
    const out = await fn(record);
    return { record, out };
  });
}

export async function findByPaymentReference(reference) {
  const all = Object.values((await read()).requests);
  return all.find((r) => r.payments.some((p) => p.reference === reference)) ?? null;
}