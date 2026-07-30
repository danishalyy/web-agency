import { motion } from "framer-motion";
import { FiX, FiCheck } from "react-icons/fi";
import { stagger, fadeUp, viewportOnce } from "../lib/motion";
import "./ComparisonCards.css";

const COMPARISONS = [
  { typical: "Generic templates", us: "Custom solutions" },
  { typical: "Slow communication", us: "Fast, direct response" },
  { typical: "Outdated technology", us: "Modern stack" },
  { typical: "Launch and leave", us: "Long-term support" },
];

export default function ComparisonCards({ limit }) {
  const items = limit ? COMPARISONS.slice(0, limit) : COMPARISONS;

  return (
    <motion.div
      className="comparison-grid"
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      variants={stagger(0.1)}
    >
      {items.map((c) => (
        <motion.div className="comparison-card" key={c.typical} variants={fadeUp}>
          <div className="comparison-card__row comparison-card__row--typical">
            <span className="comparison-card__icon">
              <FiX size={13} />
            </span>
            {c.typical}
          </div>
          <div className="comparison-card__arrow" aria-hidden="true">
            &darr;
          </div>
          <div className="comparison-card__row comparison-card__row--us">
            <span className="comparison-card__icon">
              <FiCheck size={13} />
            </span>
            {c.us}
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
