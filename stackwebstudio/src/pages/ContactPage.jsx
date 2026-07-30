import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiCheck, FiCalendar, FiMail, FiMapPin, FiMessageCircle, FiClock } from "react-icons/fi";
import SectionHeading from "../components/ui/SectionHeading";
import Button from "../components/ui/Button";
import Reveal from "../components/ui/Reveal";
import Faq from "../components/ui/Faq";
import { EASE } from "../lib/motion";
import useDocumentTitle from "../hooks/useDocumentTitle";
import "./ContactPage.css";

const initialForm = { name: "", email: "", message: "" };

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Enter your name.";
  if (!form.email.trim()) {
    errors.email = "Enter your email.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = "Enter a valid email.";
  }
  if (!form.message.trim()) errors.message = "Tell us a little about the project.";
  return errors;
}

const CHANNELS = [
  {
    icon: FiMail,
    label: "Email",
    value: "hello@stackwebstudio.com",
    href: "mailto:hello@stackwebstudio.com",
  },
  {
    icon: FiMessageCircle,
    label: "WhatsApp",
    value: "+1 (555) 010-0100",
    // NOTE: placeholder number — replace with a real WhatsApp Business
    // number before launch.
    href: "https://wa.me/15550100100",
  },
  {
    icon: FiMapPin,
    label: "Studio",
    value: "Remote-first — working with clients worldwide",
    href: null,
  },
  {
    icon: FiClock,
    label: "Response Time",
    value: "Within 24 hours, most often same day",
    href: null,
  },
];

const FAQ_ITEMS = [
  {
    q: "How long does a typical project take?",
    a: "Most marketing sites and small ecommerce builds land in 2–4 weeks. Larger web apps depend on scope — we'll give you a real timeline after the discovery call, not a guess.",
  },
  {
    q: "Do you work with an existing WordPress or WooCommerce site?",
    a: "Yes — a lot of our work is rebuilding or rescuing existing WordPress and WooCommerce sites rather than starting from zero.",
  },
  {
    q: "What do you need from me to get started?",
    a: "Just a rough sense of your goals and timeline. We'll ask for brand assets and content once scope is confirmed — you don't need everything ready on day one.",
  },
  {
    q: "Do you offer ongoing maintenance after launch?",
    a: "Yes, maintenance plans cover updates, backups, and monitoring so the site keeps running well after we ship it.",
  },
];

export default function ContactPage() {
  useDocumentTitle("Contact");
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // NOTE: no backend is wired up yet — this simulates a submission.
    // Replace with a real endpoint before going live.
    setStatus("submitting");
    setTimeout(() => {
      setStatus("success");
      setForm(initialForm);
    }, 900);
  };

  return (
    <div className="contact-page">
      <section className="contact-hero">
        <SectionHeading
          eyebrow="Contact"
          title="Let's build something"
          accent="worth showing off."
          align="center"
          titleAs="h1"
          description="Tell us about your project, grab a time on the calendar, or reach out directly — whatever's easiest."
          className="contact-hero__heading"
        />
      </section>

      <section className="contact-main">
        <div className="contact-main__inner">
          <div className="contact-left">
            <Reveal className="channel-list">
              {CHANNELS.map((c) => {
                const Icon = c.icon;
                const body = (
                  <>
                    <span className="channel__icon">
                      <Icon size={16} />
                    </span>
                    <span className="channel__text">
                      <span className="channel__label">{c.label}</span>
                      <span className="channel__value">{c.value}</span>
                    </span>
                  </>
                );
                return c.href ? (
                  <a key={c.label} href={c.href} target="_blank" rel="noreferrer" className="channel">
                    {body}
                  </a>
                ) : (
                  <div key={c.label} className="channel channel--static">
                    {body}
                  </div>
                );
              })}
            </Reveal>

            <Reveal delay={0.1}>
              <Button
                as="a"
                href="https://calendly.com"
                target="_blank"
                rel="noreferrer"
                variant="secondary"
                className="contact__calendly"
                cursorLabel="Book"
              >
                <FiCalendar size={16} />
                Book a discovery call
              </Button>
            </Reveal>

            <Reveal delay={0.16} className="contact-map">
              <div className="contact-map__grid" aria-hidden="true" />
              <span className="contact-map__pin">
                <FiMapPin size={18} />
              </span>
              <span className="contact-map__label">Remote-first studio</span>
            </Reveal>
          </div>

          <Reveal delay={0.08} className="contact__form-wrap">
            <AnimatePresence mode="wait">
              {status === "success" ? (
                <motion.div
                  key="success"
                  className="contact__success"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  <span className="contact__success-icon">
                    <FiCheck size={22} />
                  </span>
                  <h3>Message sent</h3>
                  <p>Thanks for reaching out — we'll get back to you within a day.</p>
                  <button
                    type="button"
                    className="contact__reset"
                    onClick={() => setStatus("idle")}
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  className="contact__form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <div className="contact__field">
                    <label htmlFor="name">Name</label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Jordan Lee"
                      aria-invalid={Boolean(errors.name)}
                    />
                    {errors.name && <span className="contact__error">{errors.name}</span>}
                  </div>

                  <div className="contact__field">
                    <label htmlFor="email">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="jordan@company.com"
                      aria-invalid={Boolean(errors.email)}
                    />
                    {errors.email && <span className="contact__error">{errors.email}</span>}
                  </div>

                  <div className="contact__field">
                    <label htmlFor="message">Project details</label>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="What are you looking to build?"
                      aria-invalid={Boolean(errors.message)}
                    />
                    {errors.message && (
                      <span className="contact__error">{errors.message}</span>
                    )}
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    className="contact__submit"
                    disabled={status === "submitting"}
                  >
                    {status === "submitting" ? "Sending…" : "Send message"}
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>
          </Reveal>
        </div>
      </section>

      <section className="contact-faq">
        <div className="contact-faq__inner">
          <SectionHeading eyebrow="FAQ" title="Questions we hear" accent="a lot." />
          <div className="contact-faq__list">
            <Faq items={FAQ_ITEMS} />
          </div>
        </div>
      </section>
    </div>
  );
}
