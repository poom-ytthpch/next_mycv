import type { Project } from "./portfolio-data";

const assetName = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
export const imageNamePattern = new RegExp("^" + assetName + "\\.(png|jpg|webp)$");
export const resumeNamePattern = new RegExp("^" + assetName + "\\.pdf$");

export const MAX_UPLOAD_SIZE = 4 * 1024 * 1024;
export class ValidationError extends Error {}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new ValidationError("Invalid project.");
  return value as Record<string, unknown>;
}
function text(value: unknown, max: number, required = true): string {
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) throw new ValidationError("Invalid or too long text field.");
  return value.trim();
}
function list(value: unknown, max: number): unknown[] {
  if (!Array.isArray(value) || value.length > max) throw new ValidationError("Invalid list or too many items.");
  return value;
}
function https(value: unknown, optional = false): string {
  const url = text(value, 500, !optional);
  if (!url && optional) return "";
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" && !parsed.username && !parsed.password) return url;
  } catch { /* Invalid URL. */ }
  throw new ValidationError("Links must be valid HTTPS URLs.");
}
function imagePath(value: unknown): string {
  const src = text(value, 300);
  if (/^\/images\/[a-zA-Z0-9/_-]+\.(png|jpe?g|webp)$/i.test(src)) return src;
  if (src.startsWith("/api/media/") && imageNamePattern.test(src.slice(11))) return src;
  throw new ValidationError("Use uploaded or existing portfolio images only.");
}

export function validateProjects(value: unknown): Project[] {
  const names = new Set<string>();
  return list(value, 40).map((item) => {
    const p = record(item);
    const name = text(p.name, 180);
    if (names.has(name.toLowerCase())) throw new ValidationError("Project names must be unique.");
    names.add(name.toLowerCase());
    if (typeof p.private !== "boolean") throw new ValidationError("Invalid visibility.");
    if (p.employment !== undefined && p.employment !== "Contract") throw new ValidationError("Invalid employment type.");
    return {
      name,
      ...(p.nameTh !== undefined ? { nameTh: text(p.nameTh, 180, false) } : {}),
      ...(p.descriptionTh !== undefined ? { descriptionTh: text(p.descriptionTh, 2500, false) } : {}),
      description: text(p.description, 2500),
      github: https(p.github, true),
      private: p.private,
      ...(p.employment === "Contract" ? { employment: "Contract" as const } : {}),
      stacks: [...new Set(list(p.stacks, 40).map((s) => text(s, 80, false)).filter(Boolean))],
      images: [...new Set(list(p.images, 24).map(imagePath))],
      links: list(p.links ?? [], 12).map((link) => {
        const l = record(link);
        return { label: text(l.label, 80), ...(l.labelTh !== undefined ? { labelTh: text(l.labelTh, 80, false) } : {}), href: https(l.href) };
      }),
    };
  });
}

export function uploadExtension(bytes: Uint8Array, type: string, kind: "resume" | "image"): string {
  const matches = (signature: number[], offset = 0) => signature.every((b, i) => bytes[offset + i] === b);
  if (kind === "resume" && type === "application/pdf" && matches([37,80,68,70,45])) return "pdf";
  if (kind === "image") {
    if (type === "image/png" && matches([137,80,78,71,13,10,26,10])) return "png";
    if (type === "image/jpeg" && matches([255,216,255])) return "jpg";
    if (type === "image/webp" && matches([82,73,70,70]) && matches([87,69,66,80], 8)) return "webp";
  }
  throw new ValidationError(kind === "resume" ? "Upload a valid PDF file." : "Upload a PNG, JPEG or WebP image.");
}
