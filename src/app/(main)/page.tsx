import Hero from "./_components/Hero";
import FeaturesSections from "./_components/FeaturesSections";
import BottomCta from "./_components/BottomCta";
import FaqSectionPlain from "./_components/faq";

export default function Home() {
  return (
    <main>
      <Hero />
      <FeaturesSections />
      <FaqSectionPlain />
      <BottomCta />
    </main>
  );
}
