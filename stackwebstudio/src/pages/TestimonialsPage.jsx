import { motion } from "framer-motion";
import SectionHeading from "../components/ui/SectionHeading";
import TestimonialCard from "../components/TestimonialCard";
import VoiceNote from "../components/VoiceNote";
import CtaBand from "../components/CtaBand";
import { TESTIMONIALS, VOICE_NOTES } from "../data/testimonials";
import { stagger, fadeUp, viewportOnce, tiltFor } from "../lib/motion";
import useDocumentTitle from "../hooks/useDocumentTitle";
import "./TestimonialsPage.css";

export default function TestimonialsPage() {
  useDocumentTitle("Testimonials");
  return (
    <div className="testimonials-page">
      <section className="testimonials-page__hero">
        <SectionHeading
          eyebrow="Testimonials"
          title="What clients"
          accent="say about us."
          align="center"
          titleAs="h1"
          description="Real feedback from projects we've shipped — unedited, including a few in their own voice."
        />
      </section>

      <section className="voice-notes-section">
        <div className="voice-notes-section__inner">
          <motion.div
            className="voice-notes-section__grid"
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
            variants={stagger(0.12)}
          >
            {VOICE_NOTES.map((note) => (
              <motion.div key={note.id} variants={fadeUp}>
                <VoiceNote note={note} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="testimonials-page__grid-section">
        <motion.div
          className="testimonials-page__grid"
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          variants={stagger(0.08)}
        >
          {TESTIMONIALS.map((t, i) => (
            <TestimonialCard key={t.id} testimonial={t} rotate={tiltFor(i)} />
          ))}
        </motion.div>
      </section>

      <CtaBand
        eyebrow="Join them"
        title="Your project could be next."
        description="Let's talk about what you're building and see if we're a fit."
      />
    </div>
  );
}
