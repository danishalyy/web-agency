import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiCheck } from "react-icons/fi";
import SectionHeading from "./ui/SectionHeading";
import Button from "./ui/Button";
import { stagger, fadeUp, viewportOnce } from "../lib/motion";
import "./CarePlans.css";

const PLANS = [
  {
    name: "Essential Care",
    price: "$49",
    features: [
      "Website monitoring",
      "Security updates",
      "SSL",
      "Weekly backups",
      "Email support",
    ],
  },
  {
    name: "Business Care",
    price: "$99",
    recommended: true,
    features: [
      "Everything in Essential",
      "Daily backups",
      "Performance monitoring",
      "Priority support",
      "Monthly optimization",
    ],
  },
  {
    name: "Premium Care",
    price: "$199",
    features: [
      "Everything in Business",
      "Unlimited minor updates",
      "Emergency support",
      "Advanced monitoring",
      "Performance reports",
      "Dedicated account management",
    ],
  },
];

export default function CarePlans() {
  return (
    <section className="care-plans">
      <div className="care-plans__inner">
        <SectionHeading
          eyebrow="Care Plans"
          title="Your site still needs"
          accent="someone watching it."
          description="Managed care plans that keep the site fast, secure, and backed up long after launch."
        />

        <motion.div
          className="care-plans__grid"
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          variants={stagger(0.1)}
        >
          {PLANS.map((plan) => (
            <motion.div
              key={plan.name}
              className={`care-plan ${plan.recommended ? "care-plan--recommended" : ""}`}
              variants={fadeUp}
            >
              {plan.recommended && <span className="care-plan__badge">Recommended</span>}
              <h3 className="care-plan__name">{plan.name}</h3>
              <div className="care-plan__price">
                <span className="care-plan__price-value">{plan.price}</span>
                <span className="care-plan__price-period">/month</span>
              </div>
              <ul className="care-plan__features">
                {plan.features.map((f) => (
                  <li key={f}>
                    <FiCheck size={14} />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                as={Link}
                to="/contact"
                variant={plan.recommended ? "primary" : "secondary"}
                className="care-plan__cta"
              >
                Choose Plan
              </Button>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
