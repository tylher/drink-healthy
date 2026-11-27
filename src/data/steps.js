/* ---------------------------------------------------------------------------
   How ordering works: the five steps and the finale.

   PLACEHOLDERS: confirm every line with the client before the pitch, especially
   the payment methods (step 3), how slots work (step 2), what "made for your
   slot" means in practice (step 4) and where the riders deliver (step 5).

   COLOURS (per step)
   - accent: the bright colour of the step. Used for the road fill, the glow,
             the surge and the node. Not used for small text (too light on the page).
   - ink:    a darker version of the accent that is safe for text on the pale page
   - tint:   a pale wash of the accent, the background of the illustration

   TITLES are two parts: the second part is drawn in the step's `ink` colour.
   --------------------------------------------------------------------------- */

export const STEPS = [
  {
    id: "pick",
    scene: "pick",
    title: ["Pick your", "juices"],
    text: "Browse the menu and add what you like. Mix flavours, choose a size and build your order in a minute.",
    accent: "#8A1F45",
    ink: "#8A1F45",
    tint: "#F6DEE6",
  },
  {
    id: "time",
    scene: "time",
    title: ["Choose when", "it arrives"],
    text: "Pick a day and a time slot that works for you. Order early for the slot you want.",
    accent: "#E8891C",
    ink: "#A65600",
    tint: "#FCE9C9",
  },
  {
    id: "pay",
    scene: "pay",
    title: ["Pay", "securely"],
    text: "Pay by card, bank transfer or USSD through Paystack. Your confirmation arrives straight away.",
    accent: "#3E7D3A",
    ink: "#2F602E",
    tint: "#DEEBD8",
  },
  {
    id: "fresh",
    scene: "fresh",
    title: ["We make it", "fresh"],
    text: "Your order is made in Lagos for your slot, then bottled and packed.",
    accent: "#D93A5B",
    ink: "#B42246",
    tint: "#FAD9DF",
  },
  {
    id: "deliver",
    scene: "deliver",
    title: ["It arrives at", "your door"],
    text: "Our rider brings it to your home, office or event venue, and you get an update when it is on the way.",
    accent: "#8A1F45",
    ink: "#8A1F45",
    tint: "#F6DEE6",
  },
];

export const FINALE = {
  id: "finale",
  title: ["Ready", "when you are"],
  text: "Order in a few taps. Planning an event or an occasion? Send us the date and numbers and we will quote it, then confirm with a deposit.",
  accent: "#8A1F45",
  ink: "#8A1F45",
  primary: { label: "Order now", href: "/menu" },
  secondary: { label: "Request a quote", href: "/events" },
};