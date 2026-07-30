import { motion } from "framer-motion";
import { EASE } from "../lib/motion";
import "./ThemeToggle.css";

export default function ThemeToggle({ theme, onToggle, className = "" }) {
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      onClick={onToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      data-cursor=""
    >
      <motion.svg
        viewBox="0 0 24 24"
        width="17"
        height="17"
        fill="none"
        animate={{ rotate: isDark ? 40 : 0 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <defs>
          <mask id="theme-toggle-mask">
            <rect x="0" y="0" width="24" height="24" fill="white" />
            <motion.circle
              r="5.2"
              fill="black"
              animate={{
                cx: isDark ? 9.2 : 27,
                cy: isDark ? 9.2 : 27,
              }}
              transition={{ duration: 0.45, ease: EASE }}
            />
          </mask>
        </defs>

        {/* Sun rays — scale out/in and fade with the theme */}
        <motion.g
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          animate={{ opacity: isDark ? 0 : 1, scale: isDark ? 0.5 : 1 }}
          transition={{ duration: 0.35, ease: EASE }}
          style={{ transformOrigin: "12px 12px" }}
        >
          <line x1="12" y1="1.5" x2="12" y2="3.5" />
          <line x1="12" y1="20.5" x2="12" y2="22.5" />
          <line x1="1.5" y1="12" x2="3.5" y2="12" />
          <line x1="20.5" y1="12" x2="22.5" y2="12" />
          <line x1="4.5" y1="4.5" x2="6" y2="6" />
          <line x1="18" y1="18" x2="19.5" y2="19.5" />
          <line x1="4.5" y1="19.5" x2="6" y2="18" />
          <line x1="18" y1="6" x2="19.5" y2="4.5" />
        </motion.g>

        {/* Disc — a mask cuts a crescent once the bite circle slides in */}
        <circle cx="12" cy="12" r="5" fill="currentColor" mask="url(#theme-toggle-mask)" />
      </motion.svg>
    </button>
  );
}
