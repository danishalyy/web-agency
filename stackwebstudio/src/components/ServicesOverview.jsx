import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiLayout, FiCode, FiShoppingCart, FiTool, FiArrowRight } from "react-icons/fi";
import SectionHeading from "./ui/SectionHeading";
import Button from "./ui/Button";
import { stagger, fadeUp, viewportOnce } from "../lib/motion";
import "./ServicesOverview.css";

const CATEGORIES = [
  { icon: FiLayout, title: "Website Development", desc: "Business, corporate, landing, and portfolio sites." },
  { icon: FiCode, title: "WordPress Development", desc: "Custom builds, Elementor, theme and plugin work." },
  { icon: FiShoppingCart, title: "E-Commerce", desc: "WooCommerce storefronts, payments, and inventory." },
  { icon: FiTool, title: "Website Maintenance", desc: "Security, backups, monitoring, and support." },
];

export default function ServicesOverview() {
  return (
    <section className="services-overview">
      <div className="services-overview__inner">
        <SectionHeading
          eyebrow="Services"
          title="One team,"
          accent="everything handled."
          description="From first line of code to long-term maintenance."
        />

        <motion.div
          className="services-overview__grid"
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          variants={stagger(0.1)}
        >
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            return (
              <motion.div className="services-overview__card" key={c.title} variants={fadeUp}>
                <span className="services-overview__icon">
                  <Icon size={18} />
                </span>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
              </motion.div>
            );
          })}
        </motion.div>

        <div className="services-overview__cta">
          <Button as={Link} to="/services" variant="secondary">
            View All Services
            <FiArrowRight size={15} />
          </Button>
        </div>
      </div>
    </section>
  );
}
