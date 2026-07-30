import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiGithub, FiTwitter, FiLinkedin, FiMail, FiArrowUp } from "react-icons/fi";
import Reveal from "./ui/Reveal";
import { PROJECTS } from "../data/projects";
import "./Footer.css";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/projects", label: "Projects" },
  { to: "/about", label: "Our Approach" },
  { to: "/testimonials", label: "Testimonials" },
  { to: "/contact", label: "Contact" },
];

const SERVICES = [
  "Website Development",
  "WordPress",
  "WooCommerce",
  "Performance Optimization",
  "Website Security",
  "Maintenance",
];

const SOCIALS = [
  { icon: FiTwitter, label: "Twitter", href: "https://twitter.com" },
  { icon: FiLinkedin, label: "LinkedIn", href: "https://linkedin.com" },
  { icon: FiGithub, label: "GitHub", href: "https://github.com" },
  { icon: FiMail, label: "Email", href: "mailto:hello@stackwebstudio.com" },
];

export default function Footer() {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="footer">
      <div className="footer__inner">
        <Reveal className="footer__grid">
          <div className="footer__brand">
            <Link to="/" className="footer__logo">
              <img src="/logo-dark.png" alt="Stack Web Studio" className="footer__logo-img" />
            </Link>
            <p className="footer__tagline">
              Fast, custom websites for businesses who'd rather not look
              like everyone else.
            </p>
            <div className="footer__socials">
              {SOCIALS.map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    className="footer__social"
                  >
                    <Icon size={15} />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="footer__col">
            <h4>Navigation</h4>
            {NAV.map((link) => (
              <Link key={link.to} to={link.to}>
                {link.label}
              </Link>
            ))}
          </div>

          <div className="footer__col">
            <h4>Services</h4>
            {SERVICES.map((s) => (
              <Link key={s} to="/services">
                {s}
              </Link>
            ))}
          </div>

          <div className="footer__col">
            <h4>Recent Projects</h4>
            {PROJECTS.slice(0, 4).map((p) => (
              <Link key={p.slug} to={`/projects/${p.slug}`}>
                {p.name}
              </Link>
            ))}
          </div>

          <div className="footer__col">
            <h4>Contact</h4>
            <a href="mailto:hello@stackwebstudio.com">hello@stackwebstudio.com</a>
            <Link to="/contact">Book a call</Link>
            <Link to="/privacy">Privacy Policy</Link>
          </div>
        </Reveal>

        <span className="footer__divider" aria-hidden="true" />

        <div className="footer__bottom">
          <p>&copy; {new Date().getFullYear()} Stack Web Studio. All rights reserved.</p>
          <motion.button
            type="button"
            className="footer__top-btn"
            onClick={scrollTop}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.94 }}
          >
            Back to top
            <FiArrowUp size={13} />
          </motion.button>
        </div>
      </div>
    </footer>
  );
}
