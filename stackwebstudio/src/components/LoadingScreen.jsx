import { motion } from "framer-motion";
import { EASE } from "../lib/motion";
import "./LoadingScreen.css";

export default function LoadingScreen({ theme }) {
  return (
    <motion.div
      className="loading-screen"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, filter: "blur(6px)" }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <motion.img
        src={theme === "dark" ? "/logo-dark.png" : "/logo.png"}
        alt="Stack Web Studio"
        className="loading-screen__logo"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: EASE }}
      />

      <div className="loading-screen__bar">
        <motion.div
          className="loading-screen__fill"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, ease: EASE }}
        />
      </div>
    </motion.div>
  );
}
