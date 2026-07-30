import { useRef } from "react";
import { motion } from "framer-motion";
import { FiLayout, FiCode, FiShoppingCart, FiTool } from "react-icons/fi";
import SectionHeading from "./ui/SectionHeading";
import { stagger, fadeUp, viewportOnce } from "../lib/motion";
import "./Services.css";

export const SERVICE_CATEGORIES = [
  {
    icon: FiLayout,
    title: "Website Development",
    desc: "Custom-built sites engineered for speed, clarity, and conversion.",
    items: [
      "Business websites",
      "Corporate websites",
      "Landing pages",
      "Portfolio websites",
      "Custom websites",
      "Responsive design",
      "Performance optimization",
      "Deployment",
    ],
  },
  {
    icon: FiCode,
    title: "WordPress Development",
    desc: "Flexible builds on the platform your team can actually maintain.",
    items: [
      "Custom WordPress",
      "Elementor",
      "WooCommerce",
      "Theme customization",
      "Plugin integration",
      "Migration",
    ],
  },
  {
    icon: FiShoppingCart,
    title: "E-Commerce",
    desc: "Storefronts that handle real inventory, checkout, and growth.",
    items: [
      "WooCommerce",
      "Product management",
      "Payment gateways",
      "Shipping",
      "Checkout",
      "Customer accounts",
      "Inventory",
    ],
  },
  {
    icon: FiTool,
    title: "Website Maintenance",
    desc: "Ongoing care so the site keeps running well after launch day.",
    items: [
      "Security updates",
      "Backups",
      "Performance monitoring",
      "Bug fixes",
      "Content updates",
      "Technical support",
    ],
  },
];

function ServiceCard({ service }) {
  const ref = useRef(null);
  const Icon = service.icon;

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div ref={ref} className="service-card" variants={fadeUp} onMouseMove={handleMove}>
      <div className="service-card__spotlight" />
      <div className="service-card__icon">
        <Icon size={20} />
      </div>
      <h3 className="service-card__title">{service.title}</h3>
      <p className="service-card__desc">{service.desc}</p>
      <ul className="service-card__items">
        {service.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </motion.div>
  );
}

export default function Services() {
  return (
    <section className="services" id="services">
      <div className="services__inner">
        <SectionHeading
          eyebrow="Services"
          title="Everything your site needs,"
          accent="handled."
          titleAs="h1"
          description="From first line of code to long-term maintenance — one team, one point of contact."
        />

        <motion.div
          className="services__grid"
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          variants={stagger(0.1)}
        >
          {SERVICE_CATEGORIES.map((service) => (
            <ServiceCard key={service.title} service={service} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
