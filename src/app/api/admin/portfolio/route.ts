import { randomUUID } from "node:crypto";
import { BlobPreconditionFailedError } from "@vercel/blob";
import { PortfolioConflict } from "@/lib/local-portfolio-store";
import { adminConfigured } from "@/lib/admin-auth";
import { configuredCredentials, sameOrigin, sessionToken, sessions } from "@/lib/admin-session";
import { putAsset, readPortfolio, savePortfolio, storageReady } from "@/lib/portfolio-store";
import { MAX_UPLOAD_SIZE, ValidationError, uploadExtension, validateProjects } from "@/lib/portfolio-validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const error = (message: string, status: number) => json({ error: message }, status);

function authorize(request: Request) {
  const { username, password } = configuredCredentials();
  if (!adminConfigured(username, password)) return error("Admin credentials are not configured.", 503);
  if (!sessions.valid(sessionToken(request))) return error("Invalid credentials.", 401);
  if (!storageReady()) return error("Portfolio storage is not configured.", 503);
  return null;
}

function storageFailure(cause: unknown) {
  if (cause instanceof ValidationError) return error(cause.message, 400);
  if (cause instanceof BlobPreconditionFailedError || cause instanceof PortfolioConflict) return error("Another edit was published. Sign in again to reload.", 409);
  console.error("Portfolio admin operation failed", cause instanceof Error ? cause.name : "UnknownError");
  return error("Storage operation failed. Check portfolio storage configuration and retry.", 502);
}

export async function GET(request: Request) {
  const denied = authorize(request);
  if (denied) return denied;
  try { return json(await readPortfolio()); }
  catch (cause) { return storageFailure(cause); }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return error("Invalid request origin.", 403);
  const denied = authorize(request);
  if (denied) return denied;
  if (Number(request.headers.get("content-length")) > MAX_UPLOAD_SIZE + 100_000) return error("Maximum upload size is 4 MB.", 413);
  let form: FormData;
  try { form = await request.formData(); }
  catch { return error("Invalid form data.", 400); }
  try {
    const action = form.get("action");
    if (action !== "projects" && action !== "resume" && action !== "image") return error("Unknown action.", 400);
    const current = action === "image" ? null : await readPortfolio();
    if (current && form.get("version") !== (current.version ?? "")) return error("Another edit was published. Sign in again to reload.", 409);

    if (action === "projects" && current) {
      const raw = form.get("projects");
      if (typeof raw !== "string" || raw.length > 300_000) return error("Invalid project data.", 400);
      let parsed: unknown;
      try { parsed = JSON.parse(raw); } catch { return error("Invalid project data.", 400); }
      const projects = validateProjects(parsed);
      return json(await savePortfolio({ ...current.data, projects }, current.version));
    }

    const file = form.get("file");
    if (!(file instanceof File) || !file.size) return error("Select a file first.", 400);
    if (file.size > MAX_UPLOAD_SIZE) return error("Maximum upload size is 4 MB.", 413);
    const ext = uploadExtension(new Uint8Array(await file.slice(0, 16).arrayBuffer()), file.type, action === "resume" ? "resume" : "image");
    const name = randomUUID() + "." + ext;
    await putAsset(name, file);
    if (action === "image") return json({ path: "/api/media/" + name });
    if (!current) return error("Invalid action.", 400);
    return json(await savePortfolio({ ...current.data, resume: name }, current.version));
  } catch (cause) { return storageFailure(cause); }
}
