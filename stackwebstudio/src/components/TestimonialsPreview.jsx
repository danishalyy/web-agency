import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import SectionHeading from "./ui/SectionHeading";
import Button from "./ui/Button";
import TestimonialCard from "./TestimonialCard";
import VoiceNote from "./VoiceNote";
import { TESTIMONIALS, VOICE_NOTES } from "../data/testimonials";
import { stagger, viewportOnce, tiltFor } from "../lib/motion";
import "./TestimonialsPreview.css";

export default function TestimonialsPreview() {
  const preview = TESTIMONIALS.slice(0, 4);
  const featuredNote = VOICE_NOTES[0];

  return (
    <section className="testimonials-preview">
      <div className="testimonials-preview__inner">
        <SectionHeading
          eyebrow="Testimonials"
          title="Don't take our"
          accent="word for it."
          align="center"
          description="A few words from people we've built for."
        />

        <div className="testimonials-preview__layout">
          {featuredNote && (
            <div className="testimonials-preview__voice">
              <VoiceNote note={featuredNote} />
            </div>
          )}

          <motion.div
            className="testimonials-preview__grid"
            initial="hidden"
            whileInView="show"
            viewport={viewportOnce}
            variants={stagger(0.12)}
          >
            {preview.map((t, i) => (
              <TestimonialCard key={t.id} testimonial={t} rotate={tiltFor(i)} />
            ))}
          </motion.div>
        </div>

        <div className="testimonials-preview__cta">
          <Button as={Link} to="/testimonials" variant="secondary">
            Read All Testimonials
          </Button>
        </div>
      </div>
    </section>
  );
}
