import MenuPage from "@/components/menu/MenuPage";
import { MENU } from "@/data/menu";

export const metadata = {
  title: "Menu",
  description:
    "The full Drink Healthy menu: fresh juices, zobo, tigernut drinks and smoothies, all in 50cl bottles. Search, filter and add to your order.",
};

/* /menu
   /menu?juice=beet-pop  highlights that drink (the hero's "Order now" uses this)
   /menu#juices          jumps to a category (the footer uses this)

   This page does not read searchParams. MenuPage reads ?juice, ?q, ?category,
   ?has and ?sort in the browser, so the route prerenders as a static page. */

// Structured data so search engines can understand the drinks and their prices.
// It is built from static data, so it is safe to compute at build time.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Drink Healthy menu",
  itemListElement: MENU.map((d, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Product",
      name: d.name,
      description: d.description,
      offers: {
        "@type": "Offer",
        priceCurrency: "NGN",
        price: d.priceValue,
        availability: "https://schema.org/InStock",
      },
    },
  })),
};

export default function Menu() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <MenuPage />
    </>
  );
}