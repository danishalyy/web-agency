import Hero from "../components/Hero";
import FeaturedProjects from "../components/FeaturedProjects";
import ServicesOverview from "../components/ServicesOverview";
import WhyChooseUs from "../components/WhyChooseUs";
import TestimonialsPreview from "../components/TestimonialsPreview";
import FaqSection from "../components/FaqSection";
import CtaBand from "../components/CtaBand";

export default function Home() {
  // No hook override here — index.html's rich initial <title> already
  // covers Home, and useDocumentTitle would otherwise flatten it to just
  // "Stack Web Studio" on first paint before this component mounts.
  return (
    <>
      <Hero />
      <FeaturedProjects />
      <ServicesOverview />
      <WhyChooseUs />
      <TestimonialsPreview />
      <FaqSection />
      <CtaBand
        title="Ready to build something exceptional?"
        description="Tell us what you're building — we'll reply within a day with next steps."
      />
    </>
  );
}
