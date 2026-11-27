import EventsHero from "@/components/events-flow/EventsHero";
import BookingForm from "@/components/events-flow/BookingForm";
import Faq from "@/components/events-flow/Faq";
import { STEPS } from "@/data/events";
import { Suspense } from "react";

export const metadata = {
  title: "Book us for your event",
  description:
    "Weddings, birthdays, office parties and more. Tell us about your event, get a quote, confirm with a deposit and we deliver fresh juice to your venue in Lagos.",
};

async function BookingFormWithOccasion({ searchParams }) {
  const sp = await searchParams;
  const occasion = typeof sp?.occasion === "string" ? sp.occasion : "";
  return <BookingForm initialOccasion={occasion} />;
}

/* The events page: introduction, the booking request form, how it works, FAQ.
   /events?occasion=Wedding preselects the occasion (the homepage events section
   links here that way). */
  async function EventsPage({ searchParams }) {

  return (
    <>
      <EventsHero />

      <section id="request" aria-labelledby="request-title" className="scroll-mt-20 bg-pith py-20 lg:py-28">
        <div className="wrap">
          <h2 id="request-title" className="font-display text-h1">
            Tell us about your event
          </h2>
          <p className="mt-3 max-w-[52ch] text-body-lg text-ink-soft">
            It takes a few minutes. Sending a request books nothing and costs nothing.
          </p>
          <div className="mt-12">
             <Suspense fallback={<BookingForm initialOccasion="" />}>
              <BookingFormWithOccasion searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-title" className="bg-rind py-20 lg:py-28">
        <div className="wrap">
          <h2 id="how-title" className="font-display text-h1">
            What happens next
          </h2>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.id} className="rounded-panel bg-white p-6">
                <span className="grid size-10 place-items-center rounded-full bg-beet-600 font-semibold text-white" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-display text-h3">{s.title}</h3>
                <p className="mt-2 text-body text-ink-soft">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="bg-pith py-20 lg:py-28">
        <div className="wrap max-w-4xl">
          <h2 id="faq-title" className="font-display text-h1">
            Questions
          </h2>
          <div className="mt-8">
            <Faq />
          </div>
        </div>
      </section>
    </>
  );
}

export default EventsPage;