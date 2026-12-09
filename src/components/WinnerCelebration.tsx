"use client";

import { useEffect, useState, type CSSProperties } from "react";

import { AnnouncementBanner } from "./AnnouncementBanner";
const SEEN_KEY = "devdrawer:first-place-celebration:v1";

export function WinnerCelebration() {
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(SEEN_KEY)) return;
      localStorage.setItem(SEEN_KEY, "seen");
    } catch { return; }
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setCelebrate(true);
  }, []);

  useEffect(() => {
    if (!celebrate) return;
    const timer = window.setTimeout(() => setCelebrate(false), 3600);
    return () => window.clearTimeout(timer);
  }, [celebrate]);

  return (
    <>
      <AnnouncementBanner />
      {celebrate && (
        <div className="winner-celebration" aria-hidden="true">
          <div className="winner-toast"><span>🏆</span><strong>A little win. A big thank you.</strong><span>1st place · Hacktoberfest Hack Day</span></div>
          {Array.from({ length: 28 }, (_, i) => (
            <span key={i} className="winner-bubble" style={{
              "--bubble-left": `${(i * 37 + 9) % 100}%`,
              "--bubble-size": `${14 + (i * 19) % 66}px`,
              "--bubble-drift": `${((i * 43) % 180) - 90}px`,
              "--bubble-delay": `${(i % 7) * 0.06}s`,
              "--bubble-duration": `${2.2 + (i % 5) * 0.17}s`,
              "--bubble-hue": `${36 + (i % 4) * 6}`,
            } as CSSProperties} />
          ))}
        </div>
      )}
    </>
  );
}
