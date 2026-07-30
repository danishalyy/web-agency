import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import SectionHeading from "../components/ui/SectionHeading";
import ProjectCard from "../components/ProjectCard";
import { PROJECTS, CATEGORIES } from "../data/projects";
import { stagger } from "../lib/motion";
import useDocumentTitle from "../hooks/useDocumentTitle";
import "./Projects.css";

export default function Projects() {
  useDocumentTitle("Projects");
  const [active, setActive] = useState("All");

  const filtered = useMemo(() => {
    if (active === "All") return PROJECTS;
    return PROJECTS.filter((p) => p.category.includes(active));
  }, [active]);

  return (
    <div className="projects-page">
      <section className="projects-hero">
        <SectionHeading
          eyebrow="Our Work"
          title="Every project,"
          accent="on the record."
          align="center"
          titleAs="h1"
          description="Filter by category to see the kind of work we do most. Click any project for the full case study."
          className="projects-hero__heading"
        />

        <div className="projects-filters" role="tablist" aria-label="Filter projects by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              role="tab"
              aria-selected={active === cat}
              className={`projects-filter ${active === cat ? "projects-filter--active" : ""}`}
              onClick={() => setActive(cat)}
            >
              {active === cat && (
                <motion.span
                  layoutId="projects-filter-bg"
                  className="projects-filter__bg"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="projects-filter__label">{cat}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="projects-grid-section">
        <motion.div
          className="projects-grid"
          key={active}
          initial="hidden"
          animate="show"
          variants={stagger(0.08)}
        >
          {filtered.map((project, i) => (
            <ProjectCard key={project.slug} project={project} index={i} hoverPlay />
          ))}
        </motion.div>

        {filtered.length === 0 && (
          <p className="projects-empty">No projects in this category yet.</p>
        )}
      </section>
    </div>
  );
}
