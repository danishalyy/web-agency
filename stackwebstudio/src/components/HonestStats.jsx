import { motion } from "framer-motion";
import AnimatedCounter from "./ui/AnimatedCounter";
import { stagger, fadeUp, viewportOnce } from "../lib/motion";
import "./HonestStats.css";

const STATS = [
  { kind: "counter", value: 2026, label: "Growing since" },
  { kind: "counter", value: 10, suffix: "+", label: "Projects built" },
  { kind: "text", value: "Worldwide", label: "Availability" },
  { kind: "counter", value: 100, suffix: "%", label: "Custom design" },
  { kind: "text", value: "Modern", label: "Technology stack" },
];

export default function HonestStats() {
  return (
    <motion.div
      className="honest-stats"
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      variants={stagger(0.08)}
    >
      {STATS.map((s) => (
        <motion.div className="honest-stat" key={s.label} variants={fadeUp}>
          {s.kind === "counter" ? (
            <AnimatedCounter
              className="honest-stat__value"
              value={s.value}
              suffix={s.suffix}
            />
          ) : (
            <span className="honest-stat__value">{s.value}</span>
          )}
          <span className="honest-stat__label">{s.label}</span>
        </motion.div>
      ))}
    </motion.div>
  );
}
