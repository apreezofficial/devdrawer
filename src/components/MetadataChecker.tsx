"use client";

import Link from "next/link";
import { useState } from "react";
import { ErrorText, Field, Row } from "@/components/ui";
import { useToolInput } from "@/components/useToolInput";

type Result = { url: string; title: string; description: string; images: { url: string; label: string; sizes?: string }[]; issues: string[] };
const imageUrl = (value: string, base: string) => {
  try { const url = new URL(value, base); return ["https:", "http:"].includes(url.protocol) ? url.href : null; } catch { return null; }
};

export function MetadataChecker({ kind }: { kind: "favicon" | "og" }) {
  const [url, setUrl] = useState("");
  const [html, setHtml] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [inspected, setInspected] = useState(false);
  useToolInput(kind === "favicon" ? "favicon-checker" : "og-image-checker", settings => {
    if (typeof settings.url === "string") { setUrl(settings.url); setResult(null); }
  });

  const parse = (source: string, pageUrl: string) => {
    const doc = new DOMParser().parseFromString(source, "text/html");
    const base = imageUrl(doc.querySelector("base[href]")?.getAttribute("href") ?? "", pageUrl) ?? pageUrl;
    const metas = [...doc.querySelectorAll("meta")];
    const meta = (key: string) => metas.find(m => (m.getAttribute("property") ?? m.getAttribute("name"))?.toLowerCase() === key)?.getAttribute("content")?.trim() ?? "";
    const images: Result["images"] = [];
    const issues: string[] = [];
    let title = "", description = "";
    if (kind === "favicon") {
      for (const link of doc.querySelectorAll("link[rel][href]")) {
        const rel = link.getAttribute("rel")!.toLowerCase();
        if (!rel.split(/\s+/).some(r => ["icon", "apple-touch-icon", "apple-touch-icon-precomposed", "mask-icon"].includes(r))) continue;
        const resolved = imageUrl(link.getAttribute("href")!, base);
        if (resolved) images.push({ url: resolved, label: rel, sizes: link.getAttribute("sizes") ?? undefined });
      }
      if (!images.some(i => i.label.split(/\s+/).includes("icon"))) issues.push('Missing <link rel="icon"> declaration.');
      if (!images.some(i => i.label.includes("apple-touch-icon"))) issues.push("No Apple touch icon declared.");
      title = doc.title || new URL(pageUrl).hostname;
      description = "Declared website icons";
      if (!images.length) images.push({ url: new URL("/favicon.ico", pageUrl).href, label: "Conventional /favicon.ico fallback (not declared)" });
    } else {
      title = meta("og:title"); description = meta("og:description");
      for (const m of metas) {
        const key = (m.getAttribute("property") ?? m.getAttribute("name") ?? "").toLowerCase();
        if (!["og:image", "og:image:url", "twitter:image"].includes(key)) continue;
        const resolved = imageUrl(m.getAttribute("content") ?? "", base);
        if (resolved && !images.some(i => i.url === resolved)) images.push({ url: resolved, label: key });
      }
      for (const key of ["og:title", "og:description", "og:image", "og:url", "og:type"]) if (!meta(key)) issues.push(`Missing ${key}.`);
      if (!meta("twitter:card")) issues.push("Missing twitter:card for X sharing.");
      if (!meta("og:image:alt")) issues.push("No og:image:alt description declared.");
      title ||= doc.title; description ||= meta("description");
    }
    setInspected(false);
    setResult({ url: pageUrl, title, description, images, issues });
  };

  const run = async (pasted = false) => {
    setError(""); setResult(null); setBusy(true);
    try {
      const value = url.trim();
      if (!value) throw new Error("Enter your website URL first.");
      const target = new URL(value.startsWith("http") ? value : `https://${value}`);
      if (target.protocol !== "https:") throw new Error("Enter a public HTTPS website URL.");
      if (pasted) { if (!html.trim()) throw new Error("Paste the page HTML first."); parse(html, target.href); }
      else {
        const response = await fetch("/api/metadata-check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: target.href }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        parse(data.html, data.url);
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Check failed. Try pasting the page HTML below."); }
    finally { setBusy(false); }
  };

  return <>
    <div className="field"><h2 style={{ margin: 0 }}>{kind === "favicon" ? "Check your website’s favicon" : "Check your website’s OG image"}</h2><p className="field-hint">{kind === "favicon" ? "Enter your URL to find its favicons, preview the icons, check their dimensions and spot missing declarations." : "Enter your URL to preview its social image and find missing Open Graph tags."}</p></div>
    <form onSubmit={e => { e.preventDefault(); void run(); }}>
      <Row><Field label="Website URL"><input type="text" inputMode="url" autoComplete="url" placeholder="example.com or https://example.com" value={url} onChange={e => setUrl(e.target.value)} required /></Field><button className="btn" disabled={busy}>{busy ? "Checking…" : kind === "favicon" ? "Check favicon" : "Check OG image"}</button></Row>
    </form>
    <p className="field-hint">This check fetches the public page through devdrawer. Previews load images from the website. Pages that block automated requests can be checked by pasting their HTML.</p>
    <details><summary>Check pasted HTML instead</summary><Field label="Page HTML"><textarea rows={6} value={html} onChange={e => setHtml(e.target.value)} /></Field><button className="btn btn-ghost" disabled={busy || !html.trim()} onClick={() => void run(true)}>Check HTML</button></details>
    <ErrorText>{error}</ErrorText>
    {kind === "favicon" && <p className="field-hint">Need to create icons instead? <Link href="/tools/favicon" style={{textDecoration:"underline"}}>Open Favicon Generator ↗</Link></p>}
    {result && <section aria-label="Check results">
      <h2>{result.title || "Check results"}</h2><p>{result.description}</p>
      <p className="field-hint">Checked {result.url}. This reads HTML metadata; it does not execute JavaScript or refresh social-network caches.</p>
      <h3>{result.issues.length ? "Issues to fix" : "Metadata checks passed"}</h3>
      {result.issues.length > 0 && <ul>{result.issues.map(issue => <li key={issue}>{issue}</li>)}</ul>}
      {result.images.map((img, i) => <div className="field" key={img.url}>
        <span className="field-label">{img.label}{img.sizes ? ` · ${img.sizes}` : ""}</span>
        <img src={img.url} alt={kind === "favicon" ? "Website icon preview" : "Social sharing image preview"} referrerPolicy="no-referrer" style={{ maxWidth: "100%", maxHeight: kind === "favicon" ? 96 : 360, objectFit: "contain", alignSelf: "flex-start" }} onLoad={e => {
          const img = e.currentTarget;
          img.nextElementSibling!.textContent = `${img.naturalWidth} × ${img.naturalHeight} px`;
        }} onError={e => { e.currentTarget.nextElementSibling!.textContent = "Image could not be loaded. Check the URL and access permissions."; }} />
        <span className="field-hint" role="status">Loading preview…</span>
        <a href={img.url} target="_blank" rel="noopener noreferrer" style={{ overflowWrap: "anywhere" }}>{img.url} ↗</a>
        {i === 0 && kind === "og" && <p className="field-hint">A common social-card size is 1200 × 630 px.</p>}
      </div>)}
      <button className="btn btn-ghost" onClick={() => setInspected(!inspected)}>{inspected ? "Hide" : "Show"} example markup</button>
      {inspected && <pre style={{ overflowX: "auto" }}>{kind === "favicon" ? '<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" href="/icon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">' : '<meta property="og:title" content="Your page title">\n<meta property="og:description" content="Your description">\n<meta property="og:type" content="website">\n<meta property="og:url" content="https://example.com/">\n<meta property="og:image" content="https://example.com/og.png">\n<meta property="og:image:alt" content="Describe the image">\n<meta name="twitter:card" content="summary_large_image">'}</pre>}
    </section>}
  </>;
}
