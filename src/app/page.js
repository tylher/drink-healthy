import BestSellers from "@/components/home/BestSellers";
import HeroShowcase from "@/components/home/HeroShowcase";
import HowItWorks from "@/components/home/HowItWorks";
import Ingredients from "@/components/home/Ingredients";
import Events from "@/components/home/Events";

export default function HomePage() {
  return (
    <>
      <HeroShowcase />
      <BestSellers/>
      <HowItWorks/>
      <Ingredients/>
      <Events/>
      {/* Next sections: best sellers, how ordering works, what's inside,
          events (level-rise section), customers, final call to action. */}
    </>
  );
}