import { useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import "./Button.css";

// Cache motion()-wrapped custom components (e.g. React Router's Link) so
// `as={Link}` doesn't create a new component type — and remount the DOM
// node — on every render.
const motionComponentCache = new WeakMap();
function getMotionTag(as) {
  if (typeof as === "string") return motion[as] ?? motion.button;
  if (!motionComponentCache.has(as)) {
    motionComponentCache.set(as, motion(as));
  }
  return motionComponentCache.get(as);
}

/**
 * Magnetic button: gently pulls toward the cursor within its bounds on
 * hover, then springs back. Falls back to a static button on touch devices
 * (no mousemove events fire there, so it's inert automatically). Also
 * spawns a soft ripple from the click point.
 */
export default function Button({
  children,
  variant = "primary",
  as = "button",
  className = "",
  cursorLabel,
  onClick,
  ...rest
}) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 200, damping: 18, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 200, damping: 18, mass: 0.4 });
  const [ripples, setRipples] = useState([]);

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    x.set(relX * 0.35);
    y.set(relY * 0.35);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  const handleClick = (e) => {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const id = Date.now();
      setRipples((r) => [
        ...r,
        { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
      ]);
      setTimeout(() => {
        setRipples((r) => r.filter((ripple) => ripple.id !== id));
      }, 650);
    }
    onClick?.(e);
  };

  const Tag = useMemo(() => getMotionTag(as), [as]);

  return (
    <Tag
      ref={ref}
      className={`btn btn--${variant} ${className}`.trim()}
      style={{ translateX: springX, translateY: springY }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={handleClick}
      data-cursor={cursorLabel}
      {...rest}
    >
      <span className="btn__label">{children}</span>
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          className="btn__ripple"
          style={{ left: r.x, top: r.y }}
          initial={{ opacity: 0.35, scale: 0 }}
          animate={{ opacity: 0, scale: 14 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
        />
      ))}
    </Tag>
  );
}
