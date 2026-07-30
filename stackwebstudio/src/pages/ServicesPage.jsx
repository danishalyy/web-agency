import Services from "../components/Services";
import Pricing from "../components/Pricing";
import CarePlans from "../components/CarePlans";
import CtaBand from "../components/CtaBand";
import useDocumentTitle from "../hooks/useDocumentTitle";

export default function ServicesPage() {
  useDocumentTitle("Services");
  return (
    <div className="services-page">
      <Services />
      <Pricing />
      <CarePlans />
      <CtaBand
        eyebrow="Services"
        title="Not sure which service you need?"
        description="Tell us what you're trying to build and we'll point you to the right starting point."
      />
    </div>
  );
}
