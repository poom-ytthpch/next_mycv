import { adminConfigured } from "@/lib/admin-auth";
import { configuredCredentials, credentialsMatch, sameOrigin, sessionCookieHeader, sessionToken, sessions } from "@/lib/admin-session";
import { readPortfolio, storageReady } from "@/lib/portfolio-store";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (body: unknown, status = 200, extra: Record<string,string> = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...extra } });
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Invalid request origin." }, 403);
  const { username, password } = configuredCredentials();
  if (!adminConfigured(username, password) || !storageReady()) return json({ error: "Admin is not configured." }, 503);
  if (sessions.limited()) return json({ error: "Too many login attempts. Try again later." }, 429, { "Retry-After": "300" });
  if (!request.headers.get("content-type")?.startsWith("application/json") || Number(request.headers.get("content-length")) > 4096) return json({ error: "Invalid credentials." }, 400);
  let fields;
  try { fields = JSON.parse(await request.text()); } catch { return json({ error: "Invalid credentials." }, 400); }
  if (!fields || !credentialsMatch(fields.username, fields.password, username, password)) {
    sessions.fail();
    return json({ error: "Invalid credentials." }, 401);
  }
  try {
    const snapshot = await readPortfolio();
    sessions.revoke(sessionToken(request));
    const token = sessions.issue();
    return json(snapshot, 200, { "Set-Cookie": sessionCookieHeader(token) });
  } catch { return json({ error: "Portfolio storage is unavailable." }, 503); }
}
export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Invalid request origin." }, 403);
  sessions.revoke(sessionToken(request));
  return json({ ok: true }, 200, { "Set-Cookie": sessionCookieHeader("", 0) });
}
