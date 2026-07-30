// Placeholder project data. These are illustrative example builds, not
// real client work — no company names, and no invented performance
// metrics (only factual, verifiable-style descriptors). Replace `url`,
// `video`, and the copy fields with real project content and links before
// launch. Every project renders inside a Safari window — set `video` to
// an actual clip once you have one; until then it falls back to the
// `slides` gradient.

export const CATEGORIES = [
  "All",
  "Business",
  "Landing Pages",
  "Portfolio",
  "Dashboard",
  "E-commerce",
  "SaaS",
];

export const PROJECTS = [
  {
    slug: "ecommerce-storefront",
    name: "Ecommerce Storefront",
    domain: "storefront.example.com",
    url: "https://storefront.example.com",
    category: ["E-commerce"],
    tags: ["WooCommerce", "Ecommerce"],
    result: "Full WooCommerce rebuild",
    video: null,
    slides: [
      "linear-gradient(135deg, #14141a 0%, #2a2a38 55%, #4d6fff 130%)",
      "linear-gradient(135deg, #1a1a22 0%, #35354a 55%, #6d8bff 130%)",
    ],
    summary:
      "A full WooCommerce rebuild focused on a faster, simpler checkout flow.",
    overview:
      "A storefront that needed to handle real seasonal inventory swings without falling over during launch days. We rebuilt the theme from scratch on WooCommerce, keeping the codebase lean enough for a small in-house team to maintain.",
    challenge:
      "The previous theme was assembled from stacked plugins, so pages loaded slowly and checkout abandonment was high, especially on mobile.",
    solution:
      "We stripped the plugin stack down to essentials, rebuilt the templates by hand, and simplified checkout to three steps with saved-address support.",
    technologies: ["WordPress", "WooCommerce", "Elementor", "Cloudflare"],
  },
  {
    slug: "corporate-website",
    name: "Corporate Website",
    domain: "corporate.example.com",
    url: "https://corporate.example.com",
    category: ["Business"],
    tags: ["Web Design", "Branding"],
    result: "Full brand-to-site rebuild",
    video: null,
    slides: [
      "linear-gradient(135deg, #0f0f12 0%, #1c1c22 50%, #3d3d4a 100%)",
      "linear-gradient(135deg, #14141a 0%, #24242c 50%, #4a4a58 100%)",
    ],
    summary: "A calm, credible marketing site for a professional services firm.",
    overview:
      "A firm that wanted a site as trustworthy as the advice they give clients — clear typography, generous whitespace, no stock-photo clutter.",
    challenge:
      "Strong print materials but no cohesive web presence, and a hard deadline before a conference.",
    solution:
      "We translated the print identity into a component system, built the site directly on that system, and shipped ahead of the deadline.",
    technologies: ["React", "Vite", "Tailwind CSS"],
  },
  {
    slug: "portfolio-site",
    name: "Portfolio Site",
    domain: "portfolio.example.com",
    url: "https://portfolio.example.com",
    category: ["Portfolio"],
    tags: ["WordPress", "Performance"],
    result: "Rebuilt from the ground up",
    video: null,
    slides: [
      "linear-gradient(135deg, #101014 0%, #23232c 55%, #4d6fff 140%)",
      "linear-gradient(135deg, #16161c 0%, #2a2a34 55%, #6d8bff 140%)",
    ],
    summary: "A portfolio rebuild focused on speed and clean code from day one.",
    overview:
      "The old site looked fine but loaded slowly and was painful to update. We rebuilt it on WordPress with clean markup and a content structure the owner could manage without help.",
    challenge:
      "Years of visual updates had left the underlying markup a mess — bloated plugins, unoptimized images, slow page loads.",
    solution:
      "Rebuilt the templates by hand, compressed and lazy-loaded every image, and cut the plugin count from twenty-plus down to four.",
    technologies: ["WordPress", "Elementor", "Cloudflare"],
  },
  {
    slug: "saas-web-app",
    name: "SaaS Web App",
    domain: "app.example.com",
    url: "https://app.example.com",
    category: ["SaaS", "Dashboard"],
    tags: ["Web App", "Dashboard"],
    result: "Built for offline-first reliability",
    video: null,
    slides: [
      "linear-gradient(160deg, #121216 0%, #26262f 50%, #3a3a46 100%)",
      "linear-gradient(160deg, #17171d 0%, #2c2c37 50%, #4d6fff 130%)",
    ],
    summary: "A field-reporting dashboard built for speed offline and on.",
    overview:
      "Field crews working in low-signal areas needed the app to stay fast and usable even when the network isn't cooperating.",
    challenge:
      "The original prototype was a heavy single bundle that struggled on older field devices with patchy connectivity.",
    solution:
      "Rebuilt with route-level code splitting, an offline-first data layer, and a stripped-down dashboard UI that stays responsive on weak connections.",
    technologies: ["React", "Vite", "Service Workers"],
  },
  {
    slug: "listings-platform",
    name: "Listings Platform",
    domain: "listings.example.com",
    url: "https://listings.example.com",
    category: ["Business", "Dashboard"],
    tags: ["WordPress", "Search"],
    result: "Custom listings & search system",
    video: null,
    slides: [
      "linear-gradient(135deg, #121216 0%, #22222b 50%, #4d6fff 130%)",
      "linear-gradient(135deg, #17171d 0%, #28282f 55%, #6d8bff 130%)",
    ],
    summary: "A listings-driven site with fast search and filtering.",
    overview:
      "A property-listings business that needed search to feel as fast as the national portals their clients were used to.",
    challenge:
      "The live feed updates constantly, and the old site's search took several seconds to return results.",
    solution:
      "Rebuilt the listings layer with indexed, cached queries and instant client-side filtering for a near-immediate search experience.",
    technologies: ["WordPress", "Cloudflare", "Custom PHP"],
  },
  {
    slug: "landing-page-funnel",
    name: "Landing Page Funnel",
    domain: "getstarted.example.com",
    url: "https://getstarted.example.com",
    category: ["Landing Pages"],
    tags: ["Landing Page", "Bookings"],
    result: "Single-page booking funnel",
    video: null,
    slides: [
      "linear-gradient(160deg, #101014 0%, #202029 50%, #4d6fff 130%)",
      "linear-gradient(160deg, #16161c 0%, #26262f 50%, #6d8bff 130%)",
    ],
    summary: "A single-page booking funnel for a services business.",
    overview:
      "A business that needed one focused page turning visitors into bookings — no distractions, one clear path.",
    challenge:
      "The previous site buried the booking link three clicks deep behind a generic template homepage.",
    solution:
      "Distilled the whole site into a single scroll-driven page with the booking CTA visible within the first screen at every breakpoint.",
    technologies: ["React", "Vite", "Tailwind CSS"],
  },
];

export function getProjectBySlug(slug) {
  return PROJECTS.find((p) => p.slug === slug) || null;
}

export function getAdjacentProject(slug) {
  const index = PROJECTS.findIndex((p) => p.slug === slug);
  if (index === -1) return PROJECTS[0];
  return PROJECTS[(index + 1) % PROJECTS.length];
}
