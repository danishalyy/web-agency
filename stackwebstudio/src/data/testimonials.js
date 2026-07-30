// Placeholder testimonials — illustrative example quotes, not tied to a
// specific named company. Replace `quote` and add real client photos
// before launch.

export const TESTIMONIALS = [
  {
    id: "t1",
    name: "Priya Anand",
    role: "Founder",
    company: "Ecommerce Business",
    quote:
      "The checkout rebuild alone paid for the whole project within the first month. Stack Web Studio actually explained what they were doing at every step instead of disappearing for six weeks.",
    rating: 5,
  },
  {
    id: "t2",
    name: "Marcus Webb",
    role: "Partner",
    company: "Professional Services Firm",
    quote:
      "We had a hard deadline before a conference and they hit it without cutting corners on quality. The site still looks exactly as sharp a year later.",
    rating: 5,
  },
  {
    id: "t3",
    name: "Elena Cho",
    role: "Creative Director",
    company: "Design Studio",
    quote:
      "The site finally loads as fast as it looks. It's rare to find a team that treats performance as part of the design process instead of an afterthought.",
    rating: 5,
  },
  {
    id: "t4",
    name: "Jordan Reyes",
    role: "Product Lead",
    company: "SaaS Company",
    quote:
      "Performance was non-negotiable for us and they delivered without us having to ask twice. Genuinely fast, not just fast on a good day.",
    rating: 5,
  },
  {
    id: "t5",
    name: "Harlow Bennett",
    role: "Broker",
    company: "Real Estate Business",
    quote:
      "Search on our old site took forever. Now it's instant, and that alone has changed how people use the listings page.",
    rating: 5,
  },
  {
    id: "t6",
    name: "Sam Ortiz",
    role: "Owner",
    company: "Fitness Studio",
    quote:
      "One page, one clear action, way more bookings. Sometimes the simplest fix is the right one — they talked us out of overbuilding it.",
    rating: 5,
  },
];

// Voice notes are shown as their own standalone section, separate from the
// written testimonials above. `audioSrc: null` means no recording exists
// yet for that client. The demo entries below reuse a short synthesized
// placeholder tone (not a real recording) purely so the player can be
// verified end to end — swap in real client voice notes before launch.
export const VOICE_NOTES = [
  {
    id: "v1",
    name: "Priya Anand",
    role: "Founder, Ecommerce Business",
    verified: true,
    audioSrc: "/audio/demo-note.wav",
    duration: 3,
    quote:
      "The checkout rebuild alone paid for the whole project within the first month.",
    language: "AR",
    translatedQuote:
      "The checkout rebuild alone paid for the whole project within the first month. Stack Web Studio actually explained what they were doing at every step.",
  },
  {
    id: "v2",
    name: "Marcus Webb",
    role: "Partner, Professional Services Firm",
    verified: true,
    audioSrc: "/audio/demo-note.wav",
    duration: 3,
    quote: "The site still looks exactly as sharp a year later.",
  },
];
