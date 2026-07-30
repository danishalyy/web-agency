import { motion } from "framer-motion";
import { FiStar } from "react-icons/fi";
import { fadeUpTilted } from "../lib/motion";
import "./TestimonialCard.css";

export default function TestimonialCard({ testimonial, rotate = 0, className = "" }) {
  return (
    <motion.div
      className={`testimonial-card ${className}`.trim()}
      variants={fadeUpTilted(rotate)}
      whileHover={{ rotate: 0, scale: 1.03 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
    >
      <div className="testimonial-card__stars" aria-label={`${testimonial.rating} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <FiStar
            key={i}
            size={13}
            className={i < testimonial.rating ? "star star--filled" : "star"}
          />
        ))}
      </div>

      <p className="testimonial-card__quote">&ldquo;{testimonial.quote}&rdquo;</p>

      <div className="testimonial-card__footer">
        <div className="testimonial-card__person">
          <div className="testimonial-card__avatar">
            {testimonial.name.charAt(0)}
          </div>
          <div>
            <p className="testimonial-card__name">{testimonial.name}</p>
            <p className="testimonial-card__role">
              {testimonial.role}, {testimonial.company}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
