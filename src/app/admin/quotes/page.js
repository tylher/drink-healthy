import AdminQuote from "@/components/events-flow/AdminQuote";

export const metadata = { title: "Event request", robots: { index: false, follow: false } };

export default async function AdminEventPage({ params }) {
  const { ref } = await params;
  return <AdminQuote requestRef={ref} />;
}