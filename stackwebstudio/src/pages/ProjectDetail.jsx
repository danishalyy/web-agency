import { Link, Navigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowUpRight, FiArrowLeft, FiArrowRight } from "react-icons/fi";
import SafariWindow from "../components/ui/SafariWindow";
import Button from "../components/ui/Button";
import Reveal from "../components/ui/Reveal";
import { getProjectBySlug, getAdjacentProject } from "../data/projects";
import { viewportOnce } from "../lib/motion";
import useDocumentTitle from "../hooks/useDocumentTitle";
import "./ProjectDetail.css";

function StaticSlide({ project }) {
  return <div className="pd-slide" style={{ background: project.slides[0] }} />;
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = getProjectBySlug(slug);
  useDocumentTitle(project ? project.name : "Project not found");

  if (!project) {
    return <Navigate to="/projects" replace />;
  }

  const next = getAdjacentProject(slug);

  return (
    <div className="pd">
      <section className="pd-hero">
        <Reveal as="p" className="pd-hero__eyebrow">
          <Link to="/projects">Work</Link> / {project.name}
        </Reveal>
        <Reveal as="h1" delay={0.06} className="pd-hero__title">
          {project.name}
        </Reveal>
        <Reveal delay={0.12} className="pd-hero__summary">
          {project.summary}
        </Reveal>
        <Reveal delay={0.18} className="pd-hero__tags">
          {project.tags.map((t) => (
            <span key={t} className="pd-hero__tag">
              {t}
            </span>
          ))}
        </Reveal>
      </section>

      <section className="pd-stage">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="pd-stage__frame"
        >
          <SafariWindow domain={project.domain}>
            {project.video ? (
              <video
                className="pd-video"
                src={project.video}
                autoPlay
                loop
                muted
                playsInline
              />
            ) : (
              <StaticSlide project={project} />
            )}
          </SafariWindow>
        </motion.div>

        <Button
          as="a"
          href={project.url}
          target="_blank"
          rel="noreferrer"
          variant="primary"
          className="pd-stage__visit"
          cursorLabel="Visit"
        >
          Visit Website
          <FiArrowUpRight size={16} />
        </Button>
      </section>

      <section className="pd-body">
        <div className="pd-body__inner">
          <div className="pd-body__col">
            <Reveal as="h2" className="pd-body__heading">
              Overview
            </Reveal>
            <Reveal delay={0.05} as="p" className="pd-body__text">
              {project.overview}
            </Reveal>
          </div>
          <div className="pd-body__col">
            <Reveal as="h2" className="pd-body__heading">
              Challenge
            </Reveal>
            <Reveal delay={0.05} as="p" className="pd-body__text">
              {project.challenge}
            </Reveal>
          </div>
          <div className="pd-body__col">
            <Reveal as="h2" className="pd-body__heading">
              Solution
            </Reveal>
            <Reveal delay={0.05} as="p" className="pd-body__text">
              {project.solution}
            </Reveal>
          </div>
        </div>

        <Reveal className="pd-tech">
          <span className="pd-tech__label">Technologies</span>
          <div className="pd-tech__list">
            {project.technologies.map((t) => (
              <span key={t} className="pd-tech__chip">
                {t}
              </span>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="pd-next">
        <Link to={`/projects/${next.slug}`} className="pd-next__link" data-cursor="View">
          <span className="pd-next__label">
            Next project <FiArrowRight size={14} />
          </span>
          <span className="pd-next__name">{next.name}</span>
        </Link>
        <Link to="/projects" className="pd-next__back">
          <FiArrowLeft size={14} />
          All projects
        </Link>
      </section>
    </div>
  );
}
