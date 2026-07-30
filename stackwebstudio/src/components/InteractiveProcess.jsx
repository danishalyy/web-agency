import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiSearch,
  FiCompass,
  FiPenTool,
  FiCode,
  FiCheckCircle,
  FiSend,
  FiLifeBuoy,
} from "react-icons/fi";
import { stagger, fadeUp, viewportOnce } from "../lib/motion";
import "./InteractiveProcess.css";

const STEPS = [
  {
    icon: FiSearch,
    title: "Discover",
    short: "Understand your goals before opening a design file.",
    detail:
      "We ask about your business, your customers, and what's actually broken about your current site — not just what it looks like.",
  },
  {
    icon: FiCompass,
    title: "Strategy",
    short: "Turn that into a plan, not a guess.",
    detail:
      "Sitemap, content priorities, and technical approach mapped out before any pixels move, so nothing gets rebuilt halfway through.",
  },
  {
    icon: FiPenTool,
    title: "Design",
    short: "Real layouts with your real content.",
    detail:
      "No lorem ipsum in a template. We design with your actual copy and images so what you approve is what you get.",
  },
  {
    icon: FiCode,
    title: "Development",
    short: "Clean code, built to last.",
    detail:
      "Hand-built, checked in as we go — you can see progress throughout, not just at the very end.",
  },
  {
    icon: FiCheckCircle,
    title: "Testing",
    short: "Every browser, every screen size.",
    detail:
      "Cross-browser checks, performance passes, and a full accessibility review before anything goes live.",
  },
  {
    icon: FiSend,
    title: "Launch",
    short: "Go live without the drama.",
    detail:
      "DNS, SSL, and deployment handled carefully, with a rollback plan in place in case anything needs a second look.",
  },
  {
    icon: FiLifeBuoy,
    title: "Support",
    short: "We don't disappear after launch.",
    detail:
      "Included support for real bugs, plus optional ongoing care plans if you want us watching the site long-term.",
  },
];

export default function InteractiveProcess() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <motion.div
      className="process-journey"
      initial="hidden"
      whileInView="show"
      viewport={viewportOnce}
      variants={stagger(0.06)}
    >
      {STEPS.map((step, i) => {
        const Icon = step.icon;
        const isOpen = openIndex === i;
        return (
          <motion.div
            key={step.title}
            className={`process-journey__step ${isOpen ? "process-journey__step--open" : ""}`}
            variants={fadeUp}
          >
            <button
              type="button"
              className="process-journey__header"
              onClick={() => setOpenIndex(isOpen ? null : i)}
              aria-expanded={isOpen}
            >
              <span className="process-journey__index">{String(i + 1).padStart(2, "0")}</span>
              <span className="process-journey__icon">
                <Icon size={17} />
              </span>
              <span className="process-journey__titles">
                <span className="process-journey__title">{step.title}</span>
                <span className="process-journey__short">{step.short}</span>
              </span>
              <motion.span
                className="process-journey__chevron"
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.3 }}
              >
                &darr;
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  className="process-journey__detail-wrap"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="process-journey__detail">{step.detail}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
