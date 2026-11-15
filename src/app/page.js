import BestSellers from "@/components/home/BestSellers";
import HeroShowcase from "@/components/home/HeroShowcase";

export default function HomePage() {
  return (
    <>
      <HeroShowcase />
      <BestSellers/>
      {/* Next sections: best sellers, how ordering works, what's inside,
          events (level-rise section), customers, final call to action. */}
    </>
  );
}