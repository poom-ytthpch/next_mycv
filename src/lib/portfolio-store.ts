import { get, put } from "@vercel/blob";
import { defaultPortfolio, type PortfolioData } from "./portfolio-data";
import { resumeNamePattern, validateProjects } from "./portfolio-validation";

const manifest = "portfolio/content.json";
export const storageReady = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
export const assetPath = (name: string) => "portfolio/assets/" + name;

export async function readPortfolio(): Promise<{ data: PortfolioData; version: string | null }> {
  if (!storageReady()) return { data: defaultPortfolio, version: null };
  const result = await get(manifest, { access: "private", useCache: false });
  if (!result) return { data: defaultPortfolio, version: null };
  if (result.statusCode !== 200) throw new Error("Unexpected manifest response");
  const saved: PortfolioData = await new Response(result.stream).json();
  if (saved.resume !== null && (typeof saved.resume !== "string" || !resumeNamePattern.test(saved.resume))) throw new Error("Invalid resume reference");
  return { data: { projects: validateProjects(saved.projects), resume: saved.resume }, version: result.blob.etag };
}

export async function publicPortfolio(): Promise<PortfolioData> {
  try { return (await readPortfolio()).data; }
  catch { console.error("Portfolio storage unavailable; using bundled content."); return defaultPortfolio; }
}

export async function savePortfolio(data: PortfolioData, version: string | null) {
  const result = await put(manifest, JSON.stringify(data), {
    access: "private", contentType: "application/json",
    allowOverwrite: version !== null, ...(version ? { ifMatch: version } : {}),
    cacheControlMaxAge: 60,
  });
  return { data, version: result.etag };
}
