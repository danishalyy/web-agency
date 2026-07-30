import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import "./CustomCursor.css";

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState("");
  const [variant, setVariant] = useState("default"); // default | label | hidden
  const rafTarget = useRef(null);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const springX = useSpring(x, { stiffness: 400, damping: 38, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 400, damping: 38, mass: 0.4 });

  useEffect(() => {
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    setEnabled(canHover.matches);
    document.body.classList.toggle("custom-cursor-active", canHover.matches);

    const onChange = (e) => {
      setEnabled(e.matches);
      document.body.classList.toggle("custom-cursor-active", e.matches);
    };
    canHover.addEventListener("change", onChange);
    return () => {
      canHover.removeEventListener("change", onChange);
      document.body.classList.remove("custom-cursor-active");
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);

      const el = e.target.closest("[data-cursor]");
      if (rafTarget.current !== el) {
        rafTarget.current = el;
        if (el) {
          const text = el.getAttribute("data-cursor");
          setLabel(text || "");
          setVariant(text ? "label" : "hidden");
        } else {
          setVariant("default");
          setLabel("");
        }
      }
    };

    const hide = () => setVariant("hidden");
    const show = () => setVariant(rafTarget.current ? "label" : "default");

    window.addEventListener("mousemove", move, { passive: true });
    document.addEventListener("mouseleave", hide);
    document.addEventListener("mouseenter", show);
    return () => {
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", hide);
      document.removeEventListener("mouseenter", show);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      className={`cursor cursor--${variant}`}
      style={{ translateX: springX, translateY: springY }}
      aria-hidden="true"
    >
      <div className="cursor__inner">
        {label && <span className="cursor__label">{label}</span>}
      </div>
    </motion.div>
  );
}
