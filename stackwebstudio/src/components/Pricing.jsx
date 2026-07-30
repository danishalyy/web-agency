import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiCheck } from "react-icons/fi";
import SectionHeading from "./ui/SectionHeading";
import Button from "./ui/Button";
import { stagger, fadeUp, viewportOnce } from "../lib/motion";
import "./Pricing.css";

const PACKAGES = [
  {
    name: "Starter Website",
    price: "$899",
    note: "Perfect for startups and small businesses.",
    features: [
      "Up to 5 pages",
      "Responsive design",
      "Contact forms",
      "Animations",
      "SSL",
      "Domain connection",
      "30 days support",
    ],
  },
  {
    name: "Business Website",
    price: "$1,799",
    note: "For businesses ready to look the part.",
    recommended: true,
    features: [
      "Up to 10 pages",
      "Premium UI",
      "CMS",
      "Blog",
      "Advanced animations",
      "WhatsApp integration",
      "Security hardening",
      "Performance optimization",
      "60 days support",
    ],
  },
  {
    name: "E-Commerce Website",
    price: "$2,999",
    note: "A full storefront, ready to sell.",
    features: [
      "WooCommerce",
      "Payment gateways",
      "Shipping setup",
      "Inventory management",
      "Customer accounts",
      "Coupons",
      "Team training",
      "90 days support",
    ],
  },
  {
    name: "Custom Solution",
    price: "$4,500+",
    note: "Quote after a discovery call.",
    features: [
      "Custom dashboards",
      "Booking systems",
      "Business portals",
      "Management systems",
      "API integrations",
      "Automation",
      "Custom React applications",
    ],
  },
];

export default function Pricing() {
  return (
    <section className="pricing" id="pricing">
      <div className="pricing__inner">
        <SectionHeading
          eyebrow="Packages"
          title="Straightforward pricing,"
          accent="not a mystery quote."
          description="One-time project pricing. Every package includes a fixed number of revision rounds — ask on the call for specifics."
        />

        <motion.div
          className="pricing__grid"
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          variants={stagger(0.1)}
        >
          {PACKAGES.map((pkg) => (
            <motion.div
              key={pkg.name}
              className={`pricing-card ${pkg.recommended ? "pricing-card--recommended" : ""}`}
              variants={fadeUp}
            >
              {pkg.recommended && <span className="pricing-card__badge">Recommended</span>}
              <h3 className="pricing-card__name">{pkg.name}</h3>
              <p className="pricing-card__note">{pkg.note}</p>
              <div className="pricing-card__price">
                <span className="pricing-card__price-label">Starting at</span>
                <span className="pricing-card__price-value">{pkg.price}</span>
              </div>
              <ul className="pricing-card__features">
                {pkg.features.map((f) => (
                  <li key={f}>
                    <FiCheck size={14} />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                as={Link}
                to="/contact"
                variant={pkg.recommended ? "primary" : "secondary"}
                className="pricing-card__cta"
              >
                Get Started
              </Button>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
