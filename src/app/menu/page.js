import MenuPage from "@/components/menu/MenuPage";
import { MENU } from "@/data/menu";

export const metadata = {
  title: "Menu",
  description:
    "The full Drink Healthy menu: fresh juices, zobo, tigernut drinks and smoothies, all in 50cl bottles. Search, filter and add to your order.",
};

/* /menu
   /menu?juice=beet-pop  highlights that drink (the hero's "Order now" uses this)
   /menu#juices          jumps to a category (the footer uses this) */
export default async function Menu({ searchParams }) {
  const sp = await searchParams;
  const juice = typeof sp?.juice === "string" ? sp.juice : "";

  // Structured data so search engines can understand the drinks and their prices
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MenuPage initialJuice={juice} />
    </>
  );
}
