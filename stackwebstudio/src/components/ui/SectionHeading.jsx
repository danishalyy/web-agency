import Reveal from "./Reveal";
import "./SectionHeading.css";

/**
 * `accent` is rendered in the brand's italic serif treatment — the same
 * signature used on the wordmark and hero title — so it reads as one
 * continuous identity across the page rather than a one-off hero flourish.
 */
export default function SectionHeading({
  eyebrow,
  title,
  accent,
  suffix,
  description,
  align = "left",
  dark = false,
  titleAs = "h2",
  className = "",
}) {
  return (
    <div
      className={`section-heading section-heading--${align} ${
        dark ? "section-heading--dark" : ""
      } ${className}`.trim()}
    >
      {eyebrow && (
        <Reveal className="section-heading__eyebrow">
          <span className="section-heading__dot" />
          {eyebrow}
        </Reveal>
      )}
      <Reveal as={titleAs} delay={0.08} className="section-heading__title">
        {title} {accent && <em className="section-heading__accent">{accent}</em>}
        {suffix && <> {suffix}</>}
      </Reveal>
      {description && (
        <Reveal delay={0.16} className="section-heading__desc">
          {description}
        </Reveal>
      )}
    </div>
  );
}
