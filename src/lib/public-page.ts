import { lookup } from "node:dns/promises";
import { request } from "node:https";
import { isIP } from "node:net";

export function isPublicAddress(address: string) {
  if (isIP(address) === 4) {
    const [a, b] = address.split(".").map(Number);
    return !(a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && [0, 168].includes(b)) || (a === 100 && b >= 64 && b <= 127) || (a === 198 && [18, 19].includes(b)));
  }
  // Only globally routed IPv6 unicast; excludes mapped IPv4 and local addresses.
  return isIP(address) === 6 && /^[23][0-9a-f]{3}:/i.test(address);
}

/** Resolve and pin each HTTPS hop to a public IP; no cookies or credentials forwarded. */
export async function readPublicPage(input: string) {
  const deadline = Date.now() + 12000;
  let url = new URL(input);
  for (let hop = 0; hop < 5; hop++) {
    if (url.protocol !== "https:" || (url.port && url.port !== "443") || url.username || url.password) throw new Error("Use a public HTTPS URL without credentials or a custom port.");
    const host = url.hostname.replace(/^\[|\]$/g, "");
    const addresses = await lookup(host, { all: true });
    if (!addresses.length || addresses.some(a => !isPublicAddress(a.address))) throw new Error("Only public website addresses can be checked.");
    const timeout = deadline - Date.now();
    if (timeout <= 0) throw new Error("The website took too long to respond.");
    const address = addresses[0];
    const response = await new Promise<{ status: number; location?: string; type: string; body: string }>((resolve, reject) => {
      const req = request(url, {
        headers: { "User-Agent": "devdrawer-MetadataChecker/1.0", Accept: "text/html,application/xhtml+xml" },
        lookup: (_hostname, options, callback) => {
          if (options.all) callback(null, [address]);
          else callback(null, address.address, address.family);
        },
      }, res => {
        const status = res.statusCode ?? 502;
        if ([301, 302, 303, 307, 308].includes(status)) {
          res.resume(); resolve({ status, location: res.headers.location, type: "", body: "" }); return;
        }
        const type = res.headers["content-type"] ?? "";
        if (status !== 200 || !/text\/html|application\/xhtml\+xml/i.test(type)) {
          res.resume(); reject(new Error(status !== 200 ? `The website returned HTTP ${status}.` : "That URL does not return an HTML page.")); return;
        }
        const chunks: Buffer[] = [];
        let size = 0;
        res.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > 2 * 1024 * 1024) { req.destroy(new Error("The HTML page exceeds the 2 MB limit.")); return; }
          chunks.push(chunk);
        });
        res.on("end", () => resolve({ status, type, body: Buffer.concat(chunks).toString("utf8") }));
        res.on("error", reject);
      });
      const timer = setTimeout(() => req.destroy(new Error("The website took too long to respond.")), timeout);
      req.on("close", () => clearTimeout(timer));
      req.on("error", reject);
      req.end();
    });
    if (response.location) { url = new URL(response.location, url); continue; }
    if (response.status !== 200) throw new Error("The website returned an invalid redirect.");
    return { html: response.body, url: url.href };
  }
  throw new Error("The website redirects too many times.");
}
