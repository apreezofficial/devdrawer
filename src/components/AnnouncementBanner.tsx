"use client";

import { useEffect, useState } from "react";

const announcements = [
  {
    title: "devdrawer won 1st place!", detail: "Hacktoberfest Hack Day", cta: "See the win", icon: "⚑", theme: "gold",
    href: "https://www.mlh.com/events/hacktoberfest-hack-day-ikole-ekiti-x-google-developers-group-on-campus-fuoye/submissions",
  },
  {
    title: "Meet DRER", detail: "Your open-source desktop assistant for Mac.", cta: "Explore DRER", icon: "⌘", theme: "violet",
    href: "https://drer.apcodesphere.xyz",
  },
  {
    title: "iLoveClean", detail: "Remove background noise from audio and video.", cta: "Clean your audio", icon: "≈", theme: "mint",
    href: "https://iloveclean.pxxl.pro/",
  },
];
const slides = [...announcements, announcements[0]];

export function AnnouncementBanner() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [instant, setInstant] = useState(false);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPaused(motion.matches);
    const onVisibility = () => setHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);
  useEffect(() => {
    if (index === announcements.length) {
      const reset = window.setTimeout(() => {
        setInstant(true); setIndex(0);
      }, 650);
      return () => clearTimeout(reset);
    }
    if (paused || interacting || hidden) return;
    const timer = window.setTimeout(() => setIndex(current => current + 1), 6000);
    return () => clearTimeout(timer);
  }, [index, paused, interacting, hidden]);
  useEffect(() => {
    if (!instant) return;
    let second = 0;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setInstant(false)); });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  }, [instant]);

  return <div className="announcement-banner" role="region" aria-label="News and projects"
    onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}
    onFocusCapture={() => setInteracting(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setInteracting(false); }}>
    <div className={`announcement-track${instant ? " announcement-instant" : ""}`} style={{ transform: `translateY(-${index * 100}%)` }}>
      {slides.map((slide, i) => <a key={i} className={`announcement-slide announcement-${slide.theme}`} href={slide.href} target="_blank" rel="noopener noreferrer"
        tabIndex={i === index ? 0 : -1} aria-hidden={i !== index} aria-label={`${slide.title}. ${slide.detail} ${slide.cta}.`}>
        <span className="announcement-icon" aria-hidden="true">{slide.icon}</span>
        <strong>{slide.title}</strong><span className="announcement-detail">{slide.detail}</span>
        <span className="announcement-cta">{slide.cta} <span aria-hidden="true">↗</span></span>
      </a>)}
    </div>
    <button className="announcement-pause" aria-label={paused ? "Play announcements" : "Pause announcements"} title={paused ? "Play announcements" : "Pause announcements"} onClick={() => setPaused(value => !value)}>
      {paused ? <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5 10 6l-7 4.5Z" fill="currentColor" /></svg> : <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 2v8M9 2v8" stroke="currentColor" strokeWidth="2" /></svg>}
    </button>
  </div>;
}
