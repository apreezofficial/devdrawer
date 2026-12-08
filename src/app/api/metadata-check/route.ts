import { readPublicPage } from "@/lib/public-page";

export const runtime = "nodejs";
const requests = new Map<string, { count: number; reset: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const now = Date.now();
  if (requests.size > 5000) requests.clear();
  const limit = requests.get(ip);
  if (limit && limit.reset > now && limit.count >= 15) return Response.json({ error: "Too many checks. Please try again in a minute." }, { status: 429 });
  requests.set(ip, limit && limit.reset > now ? { ...limit, count: limit.count + 1 } : { count: 1, reset: now + 60000 });
  try {
    const body = await req.json();
    if (typeof body.url !== "string" || body.url.length > 2048) throw new Error("Enter a website URL.");
    return Response.json(await readPublicPage(body.url), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The website could not be checked.";
    return Response.json({ error: message.startsWith("getaddrinfo") ? "That website could not be found." : message }, { status: 400 });
  }
}
