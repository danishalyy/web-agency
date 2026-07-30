import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Button from "../components/ui/Button";
import { EASE } from "../lib/motion";
import useDocumentTitle from "../hooks/useDocumentTitle";
import "./NotFound.css";

export default function NotFound() {
  useDocumentTitle("Page Not Found");
  return (
    <div className="not-found">
      <div className="not-found__glow" aria-hidden="true" />
      <motion.span
        className="not-found__code"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        404
      </motion.span>
      <motion.h1
        className="not-found__title"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
      >
        This page wandered off.
      </motion.h1>
      <motion.p
        className="not-found__desc"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
      >
        The page you're looking for doesn't exist or has moved. Let's get you
        back on track.
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}
      >
        <Button as={Link} to="/" variant="primary">
          Back to Home
        </Button>
      </motion.div>
    </div>
  );
}
