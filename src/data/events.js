/* ---------------------------------------------------------------------------
   Events section data.

   The homepage section only EXPLAINS how booking works and sends the visitor to
   the events page, where the booking actually happens. Nothing is booked here.

   PLACEHOLDERS: every step, "you" and "we" line below describes the flow we
   planned (request, quote, deposit, balance, delivery). Confirm each one with the
   client before the pitch: whether they check the date first, how quotes are
   sent, what the deposit is, when the balance is due and how delivery works.
   No prices or timings are promised on purpose.

   OCCASIONS are a small personaliser: choosing one changes the example line on
   every card and is passed to the events page as ?occasion=Wedding.

   BACKDROP: a placeholder photo at /public/events/drinks-table.jpg. Replace it
   with a real photo of a drinks table at an event (same file name).
   --------------------------------------------------------------------------- */

export const OCCASIONS = [
  { id: "wedding", label: "Wedding", noun: "wedding", guests: 80 },
  { id: "birthday", label: "Birthday", noun: "birthday", guests: 25 },
  { id: "office", label: "Office party", noun: "office party", guests: 40 },
  { id: "baby-shower", label: "Baby shower", noun: "baby shower", guests: 20 },
  { id: "graduation", label: "Graduation", noun: "graduation", guests: 60 },
  { id: "other", label: "Something else", noun: "event", guests: null },
];

// Used until a visitor picks an occasion
export const DEFAULT_OCCASION = { id: null, label: "", noun: "event", guests: null };

const a = (noun) => (/^[aeiou]/i.test(noun) ? "An" : "A");

/* Each step becomes a card. The front shows `text` and an `example` that adapts to
   the chosen occasion. The back (after a click) lists what the visitor does and
   what we do. `scene` picks the illustration (see EventScenes.jsx). */
export const STEPS = [
  {
    id: "tell",
    scene: "brief",
    title: "Tell us about your event",
    text: "Share the occasion, the date and roughly how many guests.",
    example: (o) => `${a(o.noun)} ${o.noun} for ${o.guests ? `about ${o.guests} guests` : "your guests"}`,
    you: ["Fill in the short event form", "Pick the flavours you like, or ask us to suggest some"],
    we: ["Read your brief", "Check we can serve your date"],
  },
  {
    id: "quote",
    scene: "quote",
    title: "Get your quote",
    text: "We send you a quote for the drinks and the delivery to your venue.",
    example: (o) => `Your quote for the ${o.noun}: drinks, quantities, delivery`,
    you: ["Look over the quote", "Ask us to change anything you like"],
    we: ["Price the drinks and the delivery", "Update the quote until it is right"],
  },
  {
    id: "deposit",
    scene: "deposit",
    title: "Confirm with a deposit",
    text: "Accept the quote and pay a deposit to lock in your date.",
    example: (o) => `Your date is held for the ${o.noun}`,
    you: ["Accept the quote", "Pay the deposit online, securely"],
    we: ["Reserve your date", "Send you a confirmation"],
  },
  {
    id: "deliver",
    scene: "deliver",
    title: "We deliver on the day",
    text: "Pay the balance before delivery. We bring everything to your venue.",
    example: (o) => `Fresh drinks at your ${o.noun}, on the day`,
    you: ["Pay the balance before delivery", "Enjoy the day"],
    we: ["Prepare your order fresh in Lagos", "Deliver it to your venue"],
  },
];

export const BACKDROP = {
  src: "/events/drinks-table.jpg",
};