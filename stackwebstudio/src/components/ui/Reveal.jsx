import { motion } from "framer-motion";
import { fadeUp, viewportOnce } from "../../lib/motion";

/**
 * Wraps children in a restrained fade+rise reveal that fires once when
 * scrolled into view. Pass `variants` to override, or `as` to change the
 * rendered element (e.g. "span", "li").
 */
export default function Reveal({
  children,
  variants = fadeUp,
  delay = 0,
  as = "div",
  className,
  ...rest
}) {
  const MotionTag = motion[as] ?? motion.div;
  const timedVariants = delay
    ? {
        hidden: variants.hidden,
        show: {
          ...variants.show,
          transition: { ...variants.show.transition, delay },
        },
      }
    : variants;

  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      variants={timedVariants}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}
