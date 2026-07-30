import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FiPlay, FiPause, FiCheck, FiGlobe } from "react-icons/fi";
import "./VoiceNote.css";

const SPEEDS = [1, 1.5, 2];

// Deterministic pseudo-random bar heights so the same voice note always
// renders the same waveform shape (purely decorative — not derived from
// the actual audio, since these are placeholder assets).
function waveformFor(seed, count = 32) {
  let x = 0;
  for (let i = 0; i < seed.length; i++) x = (x * 31 + seed.charCodeAt(i)) >>> 0;
  const bars = [];
  for (let i = 0; i < count; i++) {
    x = (x * 1103515245 + 12345) >>> 0;
    bars.push(0.22 + ((x >>> 8) % 100) / 100 * 0.78);
  }
  return bars;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

export default function VoiceNote({ note }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const bars = useRef(waveformFor(note.id)).current;

  const canTranslate = Boolean(note.translatedQuote);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => {
      setCurrentTime(audio.currentTime);
      if (audio.duration) setProgress(audio.currentTime / audio.duration);
    };
    const onEnd = () => {
      setPlaying(false);
      setProgress(0);
      setCurrentTime(0);
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended", onEnd);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended", onEnd);
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play();
      setPlaying(true);
    }
  };

  const seek = (e) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const fraction = (e.clientX - rect.left) / rect.width;
    audio.currentTime = fraction * audio.duration;
    setProgress(fraction);
  };

  const cycleSpeed = () => {
    const next = (speedIndex + 1) % SPEEDS.length;
    setSpeedIndex(next);
    if (audioRef.current) audioRef.current.playbackRate = SPEEDS[next];
  };

  const hasAudio = Boolean(note.audioSrc);

  return (
    <div className="voice-note">
      <div className="voice-note__top">
        <div className="voice-note__avatar">
          {note.name.charAt(0)}
          {note.verified && (
            <span className="voice-note__verified-dot" aria-hidden="true" />
          )}
        </div>
        <div className="voice-note__id">
          <p className="voice-note__name">
            {note.name}
            {note.verified && (
              <span className="voice-note__badge" aria-label="Verified client">
                <FiCheck size={10} />
              </span>
            )}
          </p>
          <p className="voice-note__role">{note.role}</p>
        </div>
        {canTranslate && (
          <span className="voice-note__lang">
            {note.language} <span className="voice-note__lang-arrow">&rarr;</span>{" "}
            <span className="voice-note__lang-target">EN</span>
          </span>
        )}
      </div>

      {hasAudio ? (
        <>
          <audio ref={audioRef} src={note.audioSrc} preload="metadata" />
          <div className="voice-note__player" data-cursor="Play">
            <button
              type="button"
              className="voice-note__play"
              onClick={toggle}
              aria-label={playing ? "Pause voice note" : "Play voice note"}
            >
              {playing ? (
                <FiPause size={18} />
              ) : (
                <FiPlay size={18} style={{ marginLeft: 2 }} />
              )}
            </button>

            <div className="voice-note__wave" onClick={seek} role="presentation">
              {bars.map((h, i) => {
                const barFraction = i / bars.length;
                const played = barFraction <= progress;
                const isAtPlayhead =
                  playing && Math.abs(barFraction - progress) < 1 / bars.length;
                return (
                  <motion.span
                    key={i}
                    className={`voice-note__bar ${played ? "voice-note__bar--played" : ""}`}
                    style={{ height: `${h * 100}%` }}
                    animate={isAtPlayhead ? { scaleY: [1, 1.4, 1] } : { scaleY: 1 }}
                    transition={{ duration: 0.5, repeat: isAtPlayhead ? Infinity : 0 }}
                  />
                );
              })}
            </div>

            <span className="voice-note__time">
              {playing || currentTime > 0 ? formatTime(currentTime) : formatTime(note.duration)}
            </span>

            <button type="button" className="voice-note__speed" onClick={cycleSpeed}>
              {SPEEDS[speedIndex]}x
            </button>
          </div>
        </>
      ) : (
        <p className="voice-note__pending">No recording uploaded yet.</p>
      )}

      <p className="voice-note__quote">
        {canTranslate && showTranslation ? note.translatedQuote : note.quote}
      </p>

      {canTranslate && (
        <button
          type="button"
          className="voice-note__translate"
          onClick={() => setShowTranslation((v) => !v)}
        >
          <FiGlobe size={14} />
          {showTranslation ? "Show original" : "Translate"}
        </button>
      )}
    </div>
  );
}
