"use client";

import { useState } from "react";

/* PLACEHOLDERS: confirm each answer with the client. Answers are deliberately
   careful. They promise no timings, prices or capacity the business has not agreed. */
const QUESTIONS = [
  {
    q: "Do I pay anything to send a request?",
    a: "No. Sending a request is free and books nothing. You only pay a deposit after you have seen your quote and accepted it.",
  },
  {
    q: "How far ahead should I book?",
    a: "As early as you can. Tell us your date and we will confirm whether we can serve it when we send your quote.",
  },
  {
    q: "What if I need to change my order?",
    a: "Before you accept, ask for changes on your quote page and we will send an updated quote. After you have paid the deposit, contact us as soon as possible and we will do our best.",
  },
  {
    q: "How do I pay?",
    a: "Securely online through Paystack, by card, bank transfer or USSD. You pay a deposit to confirm your date and the balance before delivery.",
  },
  {
    q: "Where do you deliver?",
    a: "We deliver to your venue in Lagos. Tell us the area in your request and we will confirm delivery in your quote.",
  },
  {
    q: "I have allergies or dietary needs. Can you help?",
    a: "Tell us in the notes of your request, and ask us before you order. We will tell you what is in each drink.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <ul className="divide-y divide-ink/15 border-y border-ink/15">
      {QUESTIONS.map((item, i) => {
        const isOpen = open === i;
        return (
          <li key={item.q}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex min-h-14 w-full items-center justify-between gap-6 py-4 text-left font-display text-h3"
              >
                {item.q}
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink/20 transition-transform duration-500"
                  style={{ transform: isOpen ? "rotate(45deg)" : "none" }}
                >
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </button>
            </h3>
            {/* the grid-rows trick animates height without measuring it */}
            <div
              id={`faq-${i}`}
              role="region"
              className="grid transition-[grid-template-rows] duration-500 ease-pour"
              style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
            >
              <div className="overflow-hidden">
                <p className="max-w-[60ch] pb-6 text-body-lg text-ink-soft">{item.a}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}