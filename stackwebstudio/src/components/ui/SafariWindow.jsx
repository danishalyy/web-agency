import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import "./SafariWindow.css";

const TILT_SPRING = { stiffness: 220, damping: 20, mass: 0.6 };

export default function SafariWindow({ domain, children, floating = true }) {
  const ref = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const reduceMotion = useReducedMotion();

  const rotateX = useSpring(useTransform(my, [0, 1], [5, -5]), TILT_SPRING);
  const rotateY = useSpring(useTransform(mx, [0, 1], [-6, 6]), TILT_SPRING);
  const glowX = useTransform(mx, [0, 1], ["20%", "80%"]);
  const glowY = useTransform(my, [0, 1], ["10%", "60%"]);
  const reflectionBg = useTransform([glowX, glowY], ([x, y]) =>
    `radial-gradient(360px circle at ${x} ${y}, rgba(255,255,255,0.14), transparent 60%)`
  );

  const handleMove = (e) => {
    if (reduceMotion) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      className="safari"
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      animate={reduceMotion || !floating ? undefined : { y: [0, -6, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
    >
      <div className="safari__glow" aria-hidden="true" />

      <div className="safari__bar">
        <div className="safari__lights" aria-hidden="true">
          <span className="safari__light safari__light--red" />
          <span className="safari__light safari__light--yellow" />
          <span className="safari__light safari__light--green" />
        </div>
        <div className="safari__address">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="10" width="18" height="10" rx="2" stroke="currentColor" strokeWidth="1.6" />
            <path d="M7 10V7a5 5 0 0 1 10 0v3" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          <span>{domain}</span>
        </div>
        <div className="safari__spacer" aria-hidden="true" />
      </div>

      <div className="safari__content">
        {children}
        <motion.div
          className="safari__reflection"
          style={{ background: reflectionBg }}
          aria-hidden="true"
        />
      </div>
    </motion.div>
  );
}
