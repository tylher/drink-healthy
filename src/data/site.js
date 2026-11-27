/* ---------------------------------------------------------------------------
   Site-wide settings: the navigation, the footer and the contact details.
   Change a link, a handle or a number here and the header, the mobile menu and
   the footer all follow.

   OPTIONAL ENVIRONMENT VALUES (in .env.local):
     NEXT_PUBLIC_WHATSAPP   digits only with country code, e.g. 2348012345678
     NEXT_PUBLIC_EMAIL      e.g. hello@drinkhealthy.ng
   Links to a contact method that is not set are simply left out.

   Only link to pages that exist. The header shows Menu, Ingredients and Events.
   Add About and Contact here when those pages are built.
   --------------------------------------------------------------------------- */

import { MENU_CATEGORIES } from "@/data/menu";

export const SITE = {
  name: "Drink Healthy",
  tagline: "Fresh juices and wellness drinks, made fresh in Lagos.",
  note: "Home and event orders available.",
  instagram: "https://www.instagram.com/drink_healthy_/",
  instagramHandle: "@drink_healthy_",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || "",
  email: process.env.NEXT_PUBLIC_EMAIL || "",
  checkoutHref: "/checkout", // the page the cart drawer sends people to (built next)
};

export const NAV_LINKS = [
  { label: "Menu", href: "/menu" },
  { label: "Ingredients", href: "/ingredients" },
  { label: "Events", href: "/events" },
];

export const FOOTER_COLUMNS = [
  {
    title: "Menu",
    links: MENU_CATEGORIES.map((c) => ({ label: c.name, href: `/menu#${c.id}` })),
  },
  {
    title: "Explore",
    links: [
      { label: "Best sellers", href: "/#best-sellers" },
      { label: "How ordering works", href: "/#how-it-works" },
      { label: "What is inside", href: "/ingredients" },
      { label: "Plan an event", href: "/events" },
    ],
  },
];

export const contactLinks = () =>
  [
    SITE.whatsapp && { label: "WhatsApp", href: `https://wa.me/${SITE.whatsapp}`, external: true },
    { label: `Instagram ${SITE.instagramHandle}`, href: SITE.instagram, external: true },
    SITE.email && { label: SITE.email, href: `mailto:${SITE.email}`, external: false },
  ].filter(Boolean);