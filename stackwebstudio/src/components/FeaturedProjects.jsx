import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import SectionHeading from "./ui/SectionHeading";
import Button from "./ui/Button";
import ProjectCard from "./ProjectCard";
import { PROJECTS } from "../data/projects";
import { stagger, viewportOnce } from "../lib/motion";
import "./FeaturedProjects.css";

const FEATURED = PROJECTS.slice(0, 3);

export default function FeaturedProjects() {
  return (
    <section className="featured" id="work">
      <div className="featured__inner">
        <div className="featured__head">
          <SectionHeading
            eyebrow="Selected Work"
            title="Projects we're"
            accent="proud of."
            description="A sample of recent builds, shown running for real. Click through to visit any of them live."
          />
        </div>

        <motion.div
          className="featured__grid"
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          variants={stagger(0.12)}
        >
          {FEATURED.map((project, i) => (
            <ProjectCard key={project.slug} project={project} external index={i} />
          ))}
        </motion.div>

        <div className="featured__cta">
          <Button as={Link} to="/projects" variant="secondary">
            View All Projects
          </Button>
        </div>
      </div>
    </section>
  );
}
