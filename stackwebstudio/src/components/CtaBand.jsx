import { Link } from "react-router-dom";
import Reveal from "./ui/Reveal";
import Button from "./ui/Button";
import "./CtaBand.css";

export default function CtaBand({
  eyebrow = "Get Started",
  title = "Ready to start your project?",
  description = "Tell us what you're building — we'll reply within a day with next steps.",
  ctaLabel = "Book a Call",
  ctaTo = "/contact",
}) {
  return (
    <section className="cta-band">
      <div className="cta-band__glow" aria-hidden="true" />
      <Reveal className="cta-band__inner">
        <span className="cta-band__eyebrow">{eyebrow}</span>
        <h2 className="cta-band__title">{title}</h2>
        <p className="cta-band__desc">{description}</p>
        <Button as={Link} to={ctaTo} variant="ghost" className="cta-band__btn">
          {ctaLabel}
        </Button>
      </Reveal>
    </section>
  );
}
