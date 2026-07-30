// Shared animation variants — kept restrained and consistent across sections.
// Easing approximates Framer's "expo-out" for a premium, non-bouncy feel.
export const EASE = [0.16, 1, 0.3, 1];

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: EASE },
  },
};

// Same as fadeUp, but settles at a fixed rotation — used for the "messy"
// testimonial layout. Built as a variants object (not a separate `animate`
// prop) so it still composes correctly with a parent's stagger orchestration.
export function fadeUpTilted(rotate = 0) {
  return {
    hidden: { opacity: 0, y: 28, rotate },
    show: {
      opacity: 1,
      y: 0,
      rotate,
      transition: { duration: 0.7, ease: EASE },
    },
  };
}

export const fadeIn = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: 0.8, ease: EASE },
  },
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.96 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.7, ease: EASE },
  },
};

export const stagger = (staggerChildren = 0.09, delayChildren = 0) => ({
  hidden: {},
  show: {
    transition: { staggerChildren, delayChildren },
  },
});

// Default viewport config for scroll reveals — fire once, a little before
// the element is fully in view so motion feels anticipatory, not laggy.
export const viewportOnce = { once: true, margin: "-10% 0px -10% 0px" };

// Deterministic tilt pattern for the "messy" testimonial layout — cycles
// through a fixed set of small rotations so cards feel scattered rather
// than perfectly gridded, without changing on every re-render.
const TILT_PATTERN = [-2.5, 1.5, -1, 3, -3, 2, -2, 1, -1.5, 2.5];
export function tiltFor(index) {
  return TILT_PATTERN[index % TILT_PATTERN.length];
}
