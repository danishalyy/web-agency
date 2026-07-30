import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import SectionHeading from "./ui/SectionHeading";
import Button from "./ui/Button";
import ComparisonCards from "./ComparisonCards";
import "./WhyChooseUs.css";

export default function WhyChooseUs() {
  return (
    <section className="why-us">
      <div className="why-us__inner">
        <SectionHeading
          eyebrow="Why Stack Web Studio"
          title="Why businesses"
          accent="choose us."
          align="center"
        />

        <div className="why-us__body">
          <ComparisonCards limit={4} />
        </div>

        <div className="why-us__cta">
          <Button as={Link} to="/about" variant="secondary">
            More on how we work
            <FiArrowRight size={15} />
          </Button>
        </div>
      </div>
    </section>
  );
}
