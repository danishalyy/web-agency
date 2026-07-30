import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import "./TechStack.css";

const TECHNOLOGIES = [
  "React",
  "Vite",
  "Tailwind CSS",
  "WordPress",
  "WooCommerce",
  "Elementor",
  "Framer Motion",
  "Cloudflare",
  "GitHub",
  "Firebase",
  "Docker",
  "FastAPI",
];

function Badge({ label, index }) {
  const ref = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const reduceMotion = useReducedMotion();
  const springX = useSpring(mx, { stiffness: 200, damping: 16 });
  const springY = useSpring(my, { stiffness: 200, damping: 16 });

  const handleMove = (e) => {
    if (reduceMotion) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    mx.set(relX * 0.25);
    my.set(relY * 0.25);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      className={`tech-badge-float ${reduceMotion ? "" : "tech-badge-float--animated"}`}
      style={{ animationDelay: `${(index % 5) * 0.35}s` }}
    >
      <motion.span
        ref={ref}
        className="tech-badge"
        style={{ x: springX, y: springY }}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: index * 0.04 }}
      >
        {label}
      </motion.span>
    </div>
  );
}

export default function TechStack() {
  return (
    <div className="tech-stack">
      {TECHNOLOGIES.map((tech, i) => (
        <Badge key={tech} label={tech} index={i} />
      ))}
    </div>
  );
}
