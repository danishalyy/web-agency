import SectionHeading from "./ui/SectionHeading";
import Faq from "./ui/Faq";
import "./FaqSection.css";

const FAQ_ITEMS = [
  {
    q: "How long does a typical project take?",
    a: "Most marketing sites land in 2–4 weeks. Larger custom builds depend on scope — you'll get a real timeline after the discovery call, not a guess.",
  },
  {
    q: "Do you work with an existing WordPress or WooCommerce site?",
    a: "Yes — a lot of the work here is rebuilding or rescuing existing WordPress and WooCommerce sites rather than starting from zero.",
  },
  {
    q: "What's included after launch?",
    a: "Every package includes a support window. Care plans are available if you want ongoing monitoring, backups, and updates beyond that.",
  },
  {
    q: "Can you work with businesses outside the US?",
    a: "Yes — we work with clients across Europe, the UK, Canada, and Australia as well. Everything runs remotely over call and async messages.",
  },
];

export default function FaqSection() {
  return (
    <section className="faq-section">
      <div className="faq-section__inner">
        <SectionHeading eyebrow="FAQ" title="Questions clients" accent="actually ask." align="center" />
        <div className="faq-section__list">
          <Faq items={FAQ_ITEMS} />
        </div>
      </div>
    </section>
  );
}
