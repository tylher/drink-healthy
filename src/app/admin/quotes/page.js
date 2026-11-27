import { Suspense } from "react";
import AdminQuote from "@/components/events-flow/AdminQuote";

export const metadata = { title: "Event request", robots: { index: false, follow: false } };

async function AdminQuoteLoader({ params }) {
  const { ref } = await params;
  return <AdminQuote requestRef={ref} />;
}

export default function AdminQuotePage({ params }) {
  return (
    <Suspense fallback={<p>Loading request…</p>}>
      <AdminQuoteLoader params={params} />
    </Suspense>
  );
}