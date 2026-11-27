import { getRequest } from "./store";
import { tokenMatches } from "./security";
import { WorkflowError } from "./workflow";

export const json = (data, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

export const fail = (message, status = 400, extra = {}) => json({ error: message, ...extra }, status);

export const tokenFrom = (req) => req.headers.get("x-access-token") || "";

/* Load a request only if the caller holds its secret token. A wrong token and a
   missing request get the same answer, so references cannot be guessed. */
export async function loadOwned(ref, req) {
  const record = await getRequest(ref);
  if (!record || !tokenMatches(tokenFrom(req), record.tokenHash)) {
    return { error: fail("We could not find that request.", 404) };
  }
  return { record };
}

export function handleError(e) {
  if (e instanceof WorkflowError) return fail(e.message, e.status);
  console.error("[events]", e);
  return fail("Something went wrong. Please try again.", 500);
}

export const siteOrigin = (req) => process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;