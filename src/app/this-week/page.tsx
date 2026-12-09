import type { Metadata } from "next";
import Link from "next/link";
import updates from "@/data/weekly-updates.json";
import { GITHUB_URL, SITE_URL } from "@/config";

export const metadata: Metadata = {
  title: "This Week: What's New",
  description: "What shipped in devdrawer this week: new tools, fixes and improvements, with links to the source commits.",
  alternates: { canonical: "/this-week" },
  openGraph: { title: "This week in devdrawer", description: "New tools, fixes and improvements, straight from the commits.", url: "/this-week" },
};
const date = (value: string) => new Intl.DateTimeFormat("en-US", {month:"short",day:"numeric",year:"numeric",timeZone:updates.timeZone}).format(new Date(value.length === 10 ? `${value}T12:00:00Z` : value));

export default function ThisWeek() {
  const files = updates.commits.reduce((sum,commit)=>sum+commit.filesChanged,0);
  return <article className="weekly-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      "@context": "https://schema.org", "@type": "CollectionPage", name: "This week in devdrawer",
      url: `${SITE_URL}/this-week`, description: "New tools, fixes and improvements from the week's commits.",
      hasPart: updates.commits.map(commit => ({ "@type": "CreativeWork", name: commit.title, url: `${GITHUB_URL}/commit/${commit.hash}` })),
    }).replace(/</g, "\\u003c") }} />
    <nav className="crumb" aria-label="Breadcrumb"><Link href="/">All tools</Link> / This week</nav>
    <div className="weekly-hero">
      <span className="eyebrow"><span className="eyebrow-dot" /> Built in public</span>
      <h1>This week in devdrawer.</h1>
      <p>Small improvements. Useful tools. Here’s what shipped.</p>
      <span className="field-hint">{date(updates.weekStart)} — {date(updates.weekEnd)} · Pacific time</span>
    </div>
    <div className="weekly-stats">
      <div><strong>{updates.commits.length}</strong><span>commits shipped</span></div>
      <div><strong>{files}</strong><span>file changes across commits</span></div>
      <div><strong>{date(updates.asOf)}</strong><span>latest build snapshot</span></div>
    </div>
    <section aria-label="Changes shipped this week" className="weekly-timeline">
      {updates.commits.length === 0 ? <div className="weekly-entry"><h2>A fresh week.</h2><p>No commits shipped this week at the time of this build. Check back after the next release.</p></div> : updates.commits.map(commit=><section key={commit.hash} className="weekly-entry">
        <div className="weekly-entry-meta"><time dateTime={commit.date}>{date(commit.date)}</time><span>{commit.filesChanged} files changed</span></div>
        <h2>{commit.title}</h2>
        {commit.body && <p style={{whiteSpace:"pre-line"}}>{commit.body}</p>}
        {/favicon.*OG|OG.*favicon/i.test(commit.title) && <div className="weekly-tool-links"><Link href="/tools/favicon-checker">Check a website’s favicon ↗</Link><Link href="/tools/og-image-checker">Preview an OG image ↗</Link></div>}
        <a className="weekly-commit" href={`${GITHUB_URL}/commit/${commit.hash}`} target="_blank" rel="noopener noreferrer">View commit <code>{commit.hash.slice(0,7)}</code> ↗</a>
      </section>)}
    </section>
    <p className="field-hint">Generated from commits on this branch for the calendar week above. Refreshed with each build. File changes count each file once per commit.</p>
    <div className="btn-group"><Link href="/" className="btn">Explore all tools</Link><a href={`${GITHUB_URL}/commits/main/`} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">Full commit history ↗</a></div>
  </article>;
}
