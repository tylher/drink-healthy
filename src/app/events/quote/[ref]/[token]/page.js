import { getRequest } from "@/lib/events/store";
import { tokenMatches } from "@/lib/events/security";
import { publicView } from "@/lib/events/workflow";
import { isLive, mockAllowed, paymentsAvailable } from "@/lib/events/paystack";
import QuoteExperience from "@/components/events-flow/QuoteExperience";
import Link from "next/link";
import { Suspense } from "react";

export const metadata = {
  title: "Your event quote",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

async function Quote({ params, searchParams }) {
  const { ref, token } = await params;
  const sp = await searchParams;
  const record = await getRequest(ref);

  if (!record || !tokenMatches(token, record.tokenHash)) {
    return (
      <div className="wrap pb-32 pt-40">
        <h1 className="font-display text-h1">We could not find that request</h1>
        <p className="mt-4 max-w-[52ch] text-body-lg text-ink-soft">
          The link may be incomplete. Open the link we sent you again, or start a new request.
        </p>
        <Link href="/events" className="btn btn-primary mt-8 inline-flex h-14 px-8">
          Go to the events page
        </Link>
      </div>
    );
  }

  return (
    <QuoteExperience
      requestRef={ref}
      token={token}
      initial={publicView(record)}
      payments={{ available: paymentsAvailable(), mock: !isLive() && mockAllowed() }}
      returnReference={
        typeof sp?.reference === "string"
          ? sp.reference
          : typeof sp?.trxref === "string"
            ? sp.trxref
            : ""
      }
      sent={sp?.sent === "1"}
    />
  );
}

export default function QuotePage({ params, searchParams }) {
  return (
    <main>
      <Suspense fallback={<p>Loading quote…</p>}>
        <Quote params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}