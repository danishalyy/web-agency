import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import SectionHeading from "../components/ui/SectionHeading";
import Reveal from "../components/ui/Reveal";
import Button from "../components/ui/Button";
import Faq from "../components/ui/Faq";
import PhilosophyCards from "../components/PhilosophyCards";
import InteractiveProcess from "../components/InteractiveProcess";
import TechStack from "../components/TechStack";
import ComparisonCards from "../components/ComparisonCards";
import HonestStats from "../components/HonestStats";
import { EASE } from "../lib/motion";
import useDocumentTitle from "../hooks/useDocumentTitle";
import "./OurApproach.css";

const FAQ_ITEMS = [
  {
    q: "How long does a typical project take?",
    a: "Most marketing sites land in 2–4 weeks. Larger custom builds depend on scope — you'll get a real timeline after the discovery call, not a guess.",
  },
  {
    q: "Do you work with an existing WordPress or WooCommerce site?",
    a: "Yes — a lot of the work here is rebuilding or rescuing existing WordPress and WooCommerce sites rather than starting from zero.",
  },
  {
    q: "What do you need from me to get started?",
    a: "Just a rough sense of your goals and timeline. Brand assets and content come once scope is confirmed — you don't need everything ready on day one.",
  },
  {
    q: "Do you offer ongoing support after launch?",
    a: "Yes — every package includes a support window, and care plans are available if you want us watching the site long-term.",
  },
];

export default function OurApproach() {
  useDocumentTitle("Our Approach");

  return (
    <div className="inside">
      {/* Hero */}
      <section className="inside-hero">
        <Reveal as="h1" className="inside-hero__title">
          Building websites that businesses
          <br />
          <em className="inside-hero__accent">are proud to share.</em>
        </Reveal>
      </section>

      {/* Mission */}
      <section className="inside-mission">
        <Reveal as="p" className="inside-mission__text">
          We help businesses establish a modern online presence through
          thoughtful design, quality development, and support that doesn't
          end at launch.
        </Reveal>
      </section>

      {/* Philosophy */}
      <section className="inside-section">
        <div className="inside-section__inner">
          <SectionHeading eyebrow="Philosophy" title="How we" accent="think about it." />
          <div className="inside-section__body">
            <PhilosophyCards />
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="inside-section inside-section--dark">
        <div className="inside-section__inner">
          <SectionHeading
            eyebrow="Process"
            title="What actually happens"
            accent="after you say yes."
            dark
          />
          <div className="inside-section__body">
            <InteractiveProcess />
          </div>
        </div>
      </section>

      {/* Tech stack */}
      <section className="inside-section">
        <div className="inside-section__inner">
          <SectionHeading
            eyebrow="Stack"
            title="Built with tools"
            accent="that don't lock you in."
            align="center"
          />
          <div className="inside-section__body">
            <TechStack />
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="inside-section">
        <div className="inside-section__inner">
          <SectionHeading
            eyebrow="The Difference"
            title="What makes Stack Web Studio"
            accent="different."
            align="center"
          />
          <div className="inside-section__body">
            <ComparisonCards />
          </div>
        </div>
      </section>

      {/* Honest numbers */}
      <section className="inside-section inside-section--dark">
        <div className="inside-section__inner">
          <SectionHeading eyebrow="Honest Numbers" title="No inflated stats," accent="just facts." dark />
          <div className="inside-section__body">
            <HonestStats />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="inside-section">
        <div className="inside-section__inner inside-section__inner--narrow">
          <SectionHeading eyebrow="FAQ" title="Questions clients" accent="actually ask." />
          <div className="inside-section__body">
            <Faq items={FAQ_ITEMS} />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="inside-cta">
        <div className="inside-cta__glow" aria-hidden="true" />
        <motion.div
          className="inside-cta__inner"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <h2 className="inside-cta__title">Ready to build something exceptional?</h2>
          <Button as={Link} to="/contact" variant="ghost" className="inside-cta__btn">
            Start a Project
          </Button>
        </motion.div>
      </section>
    </div>
  );
}
