"use client";

import { useEffect, useState, type ReactNode } from "react";
import { GITHUB_URL } from "@/config";

export function GithubStars({ icon }: { icon: ReactNode }) {
  const [stars, setStars] = useState<number | null>(null);
  useEffect(() => {
    try {
      const stored = localStorage.getItem("devdrawer:github-stars");
      if (stored !== null && Number.isSafeInteger(Number(stored)) && Number(stored) >= 0) setStars(Number(stored));
    } catch { /* storage unavailable */ }
    const controller = new AbortController();
    fetch("/api/github-stars", { signal: controller.signal })
      .then(async response => { if (!response.ok) throw new Error("Star count unavailable"); return response.json(); })
      .then(data => {
        if (!Number.isSafeInteger(data.stars) || data.stars < 0) return;
        setStars(data.stars);
        try { localStorage.setItem("devdrawer:github-stars", String(data.stars)); } catch { /* storage unavailable */ }
      }).catch(() => { /* keep the last known count or a neutral placeholder */ });
    return () => controller.abort();
  }, []);
  const count = stars === null ? "—" : new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(stars);
  return <a className="btn nav-gh" href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label={stars === null ? "devdrawer on GitHub" : `devdrawer on GitHub, ${stars} stars`}>
    {icon}<span className="github-star-count"><span aria-hidden="true">★</span> {count}</span>
  </a>;
}
