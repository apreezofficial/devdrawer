"use client";

import { useToolInput } from "@/components/useToolInput";
import { useState } from "react";

import { CopyButton, ErrorText, Output } from "@/components/ui";

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'" };

/**
 * Pasted links often carry HTML leftovers (&amp; from an email or a web page).
 * Undo them so the query string parses correctly. Percent-escapes are left alone.
 */
export function cleanUrl(raw: string) {
  return raw
    .trim()
    .replace(/^["'<]+|["'>]+$/g, "")
    .replace(/\s+/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, name: string) => {
      if (name[0] === "#") {
        const code = name[1].toLowerCase() === "x" ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : m;
      }
      return NAMED[name.toLowerCase()] ?? m;
    });
}

const isWebUrl = (u: URL | null) => !!u && (u.protocol === "http:" || u.protocol === "https:");

export default function UrlEncode() {
  const [input, setInput] = useState("https://example.com/search?q=hello world&amp;lang=en#top");
  useToolInput("url-encode", (settings) => {
    if (settings.input !== undefined) setInput(settings.input as typeof input);
  });

  const cleaned = cleanUrl(input);
  const changed = cleaned !== input.trim();
  let decoded = "", error = "", parsed: URL | null = null;
  try { decoded = decodeURIComponent(cleaned); } catch { error = "Contains an invalid % escape, so it can't be decoded."; }
  try { parsed = new URL(cleaned); } catch { parsed = null; }
  const web = isWebUrl(parsed);

  return (
    <>
      <textarea rows={4} value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />

      {input.trim() && (
        <div className="field">
          <span className="field-label">
            {web ? "Working link" : "Cleaned text"}
            {changed && <span className="field-hint"> · fixed HTML leftovers like &amp;amp;</span>}
          </span>
          <div className="list-item" style={{ fontFamily: "inherit", flexDirection: "column", alignItems: "stretch" }}>
            {web ? (
              <a href={parsed!.href} target="_blank" rel="noopener noreferrer" className="mono" style={{ overflowWrap: "anywhere", textDecoration: "underline" }}>
                {parsed!.href}
              </a>
            ) : (
              <span className="mono" style={{ overflowWrap: "anywhere" }}>{cleaned}</span>
            )}
            <span className="btn-group">
              {web && <a className="btn btn-ghost" href={parsed!.href} target="_blank" rel="noopener noreferrer">Open ↗</a>}
              <CopyButton value={cleaned} label="Copy clean" />
            </span>
          </div>
        </div>
      )}

      <ErrorText>{error}</ErrorText>

      {parsed && (
        <table>
          <thead><tr><th>Part</th><th>Value</th></tr></thead>
          <tbody>
            {(["protocol", "host", "pathname", "hash"] as const).map((k) => parsed![k] && (
              <tr key={k}><td>{k}</td><td className="mono" style={{ overflowWrap: "anywhere" }}>{parsed![k]}</td></tr>
            ))}
            {[...parsed.searchParams].map(([k, v], i) => (
              <tr key={i}><td>?{k}</td><td className="mono" style={{ overflowWrap: "anywhere" }}>{v}</td></tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="row">
        <Output label="encodeURIComponent" value={encodeURIComponent(cleaned)} rows={3} />
        <Output label="encodeURI (keeps URL structure)" value={encodeURI(cleaned)} rows={3} />
      </div>
      {!error && <Output label="Decoded" value={decoded} rows={3} />}
    </>
  );
}
