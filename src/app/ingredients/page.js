import Ingredients from "@/components/home/Ingredients";

export const metadata = {
  title: "What's inside",
  description:
    "See exactly what goes into every Drink Healthy juice, from the main ingredient to the finishing squeeze. Fresh juices made in Lagos.",
};

// The dedicated page: the receipt stage pins to the screen and scrolling moves
// from juice to juice. Save this file as app/ingredients/page.js.
export default function IngredientsPage() {
  return <Ingredients scroll />;
}