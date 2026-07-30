import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import SafariWindow from "./ui/SafariWindow";
import { fadeUp } from "../lib/motion";
import "./ProjectCard.css";

function MediaSlides({ project, hoverPlay = false }) {
  const [index, setIndex] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const [hovering, setHovering] = useState(false);
  const videoRef = useRef(null);
  const slides = project.slides || [];
  const hasVideo = Boolean(project.video) && !videoFailed;

  // Gradient slideshow only cycles when it's the thing actually on screen —
  // not while a hover-triggered video is playing over it.
  useEffect(() => {
    if (hasVideo || slides.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 3200);
    return () => clearInterval(id);
  }, [hasVideo, slides.length]);

  useEffect(() => {
    if (!hoverPlay || !hasVideo) return;
    const video = videoRef.current;
    if (!video) return;
    if (hovering) {
      video.currentTime = 0;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [hovering, hoverPlay, hasVideo]);

  const gradientLayer = (
    <div className="project-media">
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          className="project-media__slide"
          style={{ background: slides[index] }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
        />
      </AnimatePresence>
    </div>
  );

  if (!hasVideo) return gradientLayer;

  if (!hoverPlay) {
    return (
      <video
        className="project-media__video"
        src={project.video}
        autoPlay
        loop
        muted
        playsInline
        onError={() => setVideoFailed(true)}
      />
    );
  }

  // Hover-to-play: gradient stays as the poster underneath, video fades in
  // and starts playing only while the pointer is over the card.
  return (
    <div
      className="project-media project-media--hover"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      {gradientLayer}
      <video
        ref={videoRef}
        className={`project-media__video project-media__video--hover ${
          hovering ? "project-media__video--visible" : ""
        }`}
        src={project.video}
        loop
        muted
        playsInline
        preload="metadata"
        onError={() => setVideoFailed(true)}
      />
      {!hovering && <span className="project-media__hint">Hover to preview</span>}
    </div>
  );
}

export default function ProjectCard({ project, external = false, index = 0, hoverPlay = false }) {
  const content = (
    <>
      <div className="project-card__stage">
        <SafariWindow domain={project.domain}>
          <MediaSlides project={project} hoverPlay={hoverPlay} />
        </SafariWindow>
      </div>

      <div className="project-card__meta">
        <div className="project-card__top">
          <h3 className="project-card__name">{project.name}</h3>
          <span className="project-card__result">{project.result}</span>
        </div>
        <div className="project-card__tags">
          {project.tags.map((tag) => (
            <span className="project-card__tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <span className="project-card__link">
          {external ? "Visit website" : "View case study"}
          <FiArrowUpRight size={14} />
        </span>
      </div>
    </>
  );

  const motionProps = {
    className: "project-card",
    variants: fadeUp,
    custom: index,
    whileHover: { y: -4, scale: 1.015 },
    transition: { type: "spring", stiffness: 260, damping: 24 },
  };

  if (external) {
    return (
      <motion.a
        href={project.url}
        target="_blank"
        rel="noreferrer"
        data-cursor="Visit"
        {...motionProps}
      >
        {content}
      </motion.a>
    );
  }

  return (
    <motion.div {...motionProps}>
      <Link to={`/projects/${project.slug}`} className="project-card__link-wrap" data-cursor="View">
        {content}
      </Link>
    </motion.div>
  );
}
