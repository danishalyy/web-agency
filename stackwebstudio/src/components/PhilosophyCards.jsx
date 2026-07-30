import { motion } from "framer-motion";
import { FiTarget, FiZap, FiTrendingUp, FiUsers } from "react-icons/fi";
import { stagger, fadeUp, viewportOnce } from "../lib/motion";
import "./PhilosophyCards.css";

const PHILOSOPHY = [
  {
    icon: FiTarget,
    title: "Design with Purpose",
    desc: "Every design decision should solve a real problem, not just fill space.",
  },
  {
    icon: FiZap,
    title: "Performance First",
    desc: "Fast websites create better experiences — speed isn't an afterthought here.",
  },
  {
    icon: FiTrendingUp,
    title: "Built to Scale",
    desc: "Your website is designed to grow alongside your business, not get rebuilt every two years.",
  },
  {
    icon: FiUsers,
    title: "Long-Term Partnership",
    desc: "Launching your website is just the beginning of the relationship, not the end of it.",
  },
];

export default function PhilosophyCards() {
  return (
    <motion.div
      className="philosophy-grid"
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      variants={stagger(0.1)}
    >
      {PHILOSOPHY.map((item) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.title}
            className="philosophy-card"
            variants={fadeUp}
            whileHover={{ y: -6 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
          >
            <div className="philosophy-card__icon">
              <Icon size={20} />
            </div>
            <h3 className="philosophy-card__title">{item.title}</h3>
            <p className="philosophy-card__desc">{item.desc}</p>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
