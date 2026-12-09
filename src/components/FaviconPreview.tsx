"use client";

import { useState } from "react";

type Icon = { url: string; label: string; sizes?: string };

export function FaviconPreview({ icon, title, pageUrl }: { icon: Icon; title: string; pageUrl: string }) {
  const [background, setBackground] = useState("checker");
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const vector = new URL(icon.url).pathname.toLowerCase().endsWith(".svg");
  const status = failed ? "Couldn’t load this icon" : dimensions ? vector ? "SVG · scalable" : `${dimensions.width} × ${dimensions.height} px` : "Loading icon…";
  return <article className="favicon-preview-card">
    <div className="favicon-preview-head"><div><span className="field-label">{icon.label.includes("fallback") ? "Fallback icon" : icon.label.includes("apple-touch") ? "Apple touch icon" : "Website favicon"}</span><p>{status}</p></div><a className="btn btn-ghost" href={icon.url} target="_blank" rel="noopener noreferrer">Open original ↗</a></div>
    <div className="favicon-preview-layout">
      <div className="favicon-preview-main">
        <div className={`favicon-stage favicon-stage-${background}`}>
          <img src={icon.url} alt="Enlarged favicon preview" referrerPolicy="no-referrer" width={96} height={96} hidden={failed} onLoad={event => setDimensions({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })} onError={() => setFailed(true)} />
          {failed && <span className="favicon-preview-error">Preview unavailable<br /><small>Try opening the original image.</small></span>}
        </div>
        <div className="favicon-backgrounds" role="group" aria-label="Preview background">
          {[["checker", "Transparent"], ["light", "Light"], ["dark", "Dark"]].map(([value,label]) => <button key={value} type="button" aria-pressed={background === value} onClick={() => setBackground(value)}>{label}</button>)}
        </div>
      </div>
      <div className="favicon-contexts">
        <div><span className="favicon-preview-caption">IN A BROWSER TAB</span><div className="favicon-browser"><div className="favicon-browser-tab">{!failed && <img src={icon.url} width={16} height={16} alt="" referrerPolicy="no-referrer" />}<span>{title || new URL(pageUrl).hostname}</span><span aria-hidden="true">×</span></div><div className="favicon-browser-address"><span aria-hidden="true">⌕</span> {new URL(pageUrl).hostname}</div></div></div>
        <div><span className="favicon-preview-caption">AT ACTUAL DISPLAY SIZES</span><div className="favicon-sizes">{[16,32,48].map(size => <div key={size}><div>{!failed && <img src={icon.url} alt={`${size} pixel favicon`} width={size} height={size} referrerPolicy="no-referrer" />}</div><span>{size} × {size}</span></div>)}</div></div>
      </div>
    </div>
    <div className="favicon-preview-details"><span>{icon.sizes ? `Declared size: ${icon.sizes}` : "No size declared"}</span><span>{icon.label}</span>{dimensions && !vector && (dimensions.width !== dimensions.height) && <span className="error">Icon is not square</span>}</div>
    <p className="favicon-source" title={icon.url}>{icon.url}</p>
    {failed && <p className="error" role="status">The source website may block previews, or this image URL may be missing.</p>}
  </article>;
}

export function SocialImagePreview({ image }: { image: Icon }) {
  const [status, setStatus] = useState("Loading preview…");
  return <div className="field"><span className="field-label">{image.label}</span><img src={image.url} alt="Social sharing image preview" referrerPolicy="no-referrer" style={{ width: "100%", maxHeight: 400, objectFit: "contain", borderRadius: 16, background: "var(--faint-2)" }} onLoad={event => setStatus(`${event.currentTarget.naturalWidth} × ${event.currentTarget.naturalHeight} px`)} onError={() => setStatus("Image could not be loaded. Check the URL and access permissions.")} /><span className="field-hint" role="status">{status}</span><a href={image.url} target="_blank" rel="noopener noreferrer">Open original image ↗</a></div>;
}
