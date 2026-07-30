import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Button from "./ui/Button";
import { EASE } from "../lib/motion";
import "./Hero.css";

const TICKER_ITEMS = [
  "Web Development",
  "Ecommerce",
  "Performance",
  "Hosting & Security",
  "Maintenance",
];

const headline = ["Websites built by people,", "not templates."];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.15 } },
};

const line = {
  hidden: { opacity: 0, y: "100%" },
  show: { opacity: 1, y: "0%", transition: { duration: 0.9, ease: EASE } },
};

function Ticker() {
  const row = (key) => (
    <div className="ticker__row" key={key}>
      {TICKER_ITEMS.map((item) => (
        <span className="ticker__item" key={item}>
          {item}
        </span>
      ))}
    </div>
  );
  return (
    <div className="ticker">
      <div className="ticker__track">
        {row(1)}
        {row(2)}
        {row(3)}
        {row(4)}
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero__field" aria-hidden="true">
        <span className="hero__orb hero__orb--a" />
        <span className="hero__orb hero__orb--b" />
        <span className="hero__grid" />
      </div>

      <div className="hero__content">
        <motion.div
          className="hero__badge"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <span className="hero__badge-dot" />
          Available for new projects
        </motion.div>

        <motion.h1
          className="hero__title"
          initial="hidden"
          animate="show"
          variants={container}
        >
          {headline.map((text, i) => (
            <span className="hero__title-line-mask" key={i}>
              <motion.span className="hero__title-line" variants={line}>
                {i === headline.length - 1 ? (
                  <em className="hero__title-accent">{text}</em>
                ) : (
                  text
                )}
              </motion.span>
            </span>
          ))}
        </motion.h1>

        <motion.p
          className="hero__subtitle"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.7 }}
        >
          We design and build WordPress, WooCommerce, and custom sites for
          businesses who'd rather not look like everyone else — no
          page-builder demo with your logo dropped on top.
        </motion.p>

        <motion.div
          className="hero__cta"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.85 }}
        >
          <Button as={Link} to="/projects" variant="primary" cursorLabel="View">
            View Projects
          </Button>
          <Button as={Link} to="/contact" variant="secondary">
            Book a Call
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.05 }}
          style={{ width: "100%", display: "flex", justifyContent: "center" }}
        >
          <Ticker />
        </motion.div>
      </div>

      <div className="hero__fade" aria-hidden="true" />
    </section>
  );
}
