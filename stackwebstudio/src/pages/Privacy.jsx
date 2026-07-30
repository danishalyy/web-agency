import Reveal from "../components/ui/Reveal";
import useDocumentTitle from "../hooks/useDocumentTitle";
import "./Privacy.css";

const SECTIONS = [
  {
    title: "Information we collect",
    body: "When you submit the contact form, we collect the name, email address, and project details you provide. We don't collect anything beyond what you explicitly submit.",
  },
  {
    title: "How we use it",
    body: "Information submitted through this site is used only to respond to your inquiry. We don't sell or share it with third parties for marketing purposes.",
  },
  {
    title: "Cookies",
    body: "This site stores a single local preference (light or dark mode) in your browser's local storage. It doesn't set tracking or advertising cookies.",
  },
  {
    title: "Third-party services",
    body: "Scheduling a call uses Calendly, which has its own privacy policy governing that interaction. We recommend reviewing it before booking.",
  },
  {
    title: "Contact",
    body: "Questions about this policy can be sent to hello@stackwebstudio.com.",
  },
];

export default function Privacy() {
  useDocumentTitle("Privacy Policy");
  return (
    <div className="privacy">
      <div className="privacy__inner">
        <Reveal as="p" className="privacy__eyebrow">
          Legal
        </Reveal>
        <Reveal as="h1" delay={0.06} className="privacy__title">
          Privacy Policy
        </Reveal>
        <Reveal delay={0.12} as="p" className="privacy__updated">
          Last updated: placeholder — replace with your actual policy and
          effective date before launch. This page is a starting template,
          not legal advice.
        </Reveal>

        <div className="privacy__sections">
          {SECTIONS.map((s, i) => (
            <Reveal key={s.title} delay={0.05 * i} className="privacy__section">
              <h2>{s.title}</h2>
              <p>{s.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
