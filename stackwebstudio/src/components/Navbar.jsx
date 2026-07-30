import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Link, NavLink, useLocation } from "react-router-dom";
import Button from "./ui/Button";
import ThemeToggle from "./ThemeToggle";
import "./Navbar.css";

const LINKS = [
  { to: "/services", label: "Services" },
  { to: "/projects", label: "Work" },
  { to: "/about", label: "Our Approach" },
  { to: "/testimonials", label: "Testimonials" },
];

const SPRING = { stiffness: 260, damping: 32, mass: 0.6 };

export default function Navbar({ theme, onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const { scrollY } = useScroll();
  const rawScale = useTransform(scrollY, [0, 140], [1, 0.94]);
  const rawPad = useTransform(scrollY, [0, 140], [18, 9]);
  const rawGlass = useTransform(scrollY, [0, 140], [0, 1]);

  const scale = useSpring(rawScale, SPRING);
  const padY = useSpring(rawPad, SPRING);
  const glassOpacity = useSpring(rawGlass, SPRING);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Close the mobile menu automatically whenever the route changes.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className="nav-wrap">
      <motion.div className="nav-pill" style={{ scale }}>
        <motion.div className="nav-pill__glass" style={{ opacity: glassOpacity }} />

        <motion.div
          className="nav-pill__content"
          style={{ paddingTop: padY, paddingBottom: padY }}
        >
          <motion.div
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
          >
            <Link to="/" className="nav-pill__logo" data-cursor="">
              <img
                src={theme === "dark" ? "/logo-dark.png" : "/logo.png"}
                alt="Stack Web Studio"
                className="nav-pill__logo-img"
              />
            </Link>
          </motion.div>

          <nav className="nav-pill__links" aria-label="Primary">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `nav-pill__link ${isActive ? "nav-pill__link--active" : ""}`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="nav-pill__link-bg"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="nav-pill__link-label">{link.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="nav-pill__actions">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <Button as={Link} to="/contact" variant="secondary" className="nav-pill__cta">
              Book a Call
            </Button>

            <button
              className={`nav-pill__burger ${menuOpen ? "nav-pill__burger--open" : ""}`}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              <span />
              <span />
            </button>
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="nav-mobile"
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {LINKS.map((link, i) => (
              <motion.div
                key={link.to}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 + i * 0.05, duration: 0.3 }}
              >
                <NavLink
                  to={link.to}
                  className={({ isActive }) =>
                    `nav-mobile__link ${isActive ? "nav-mobile__link--active" : ""}`
                  }
                >
                  {link.label}
                </NavLink>
              </motion.div>
            ))}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 + LINKS.length * 0.05, duration: 0.3 }}
            >
              <Button as={Link} to="/contact" variant="primary" className="nav-mobile__cta">
                Book a Call
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
