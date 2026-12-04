import { get, put } from "@vercel/blob";
import { readLocalManifest, writeLocalManifest, readLocalAsset, writeLocalAsset } from "./local-portfolio-store";
import { defaultPortfolio, type PortfolioData } from "./portfolio-data";
import { resumeNamePattern, validateProjects } from "./portfolio-validation";

const manifest = "portfolio/content.json";
const localRoot = () => process.env.PORTFOLIO_STORAGE_DIR;
export const storageReady = () => Boolean(localRoot() || process.env.BLOB_READ_WRITE_TOKEN);
export const assetPath = (name: string) => "portfolio/assets/" + name;

export async function readPortfolio(): Promise<{ data: PortfolioData; version: string | null }> {
  if (!storageReady()) return { data: defaultPortfolio, version: null };
  const root = localRoot();
  const local = root ? await readLocalManifest(root) : null;
  const result = root ? null : await get(manifest, { access: "private", useCache: false });
  if (!local && !result) return { data: defaultPortfolio, version: null };
  if (result && result.statusCode !== 200) throw new Error("Unexpected manifest response");
  const saved: PortfolioData = local ? JSON.parse(local.raw) : await new Response(result!.stream).json();
  if (saved.resume !== null && (typeof saved.resume !== "string" || !resumeNamePattern.test(saved.resume))) throw new Error("Invalid resume reference");
  return { data: { projects: validateProjects(saved.projects), resume: saved.resume }, version: local?.version ?? result!.blob.etag };
}

export async function publicPortfolio(): Promise<PortfolioData> {
  try { return (await readPortfolio()).data; }
  catch { console.error("Portfolio storage unavailable; using bundled content."); return defaultPortfolio; }
}

export async function savePortfolio(data: PortfolioData, version: string | null) {
  const root = localRoot();
  if (root) return { data, version: await writeLocalManifest(root, JSON.stringify(data), version) };
  const result = await put(manifest, JSON.stringify(data), {
    access: "private", contentType: "application/json",
    allowOverwrite: version !== null, ...(version ? { ifMatch: version } : {}),
    cacheControlMaxAge: 60,
  });
  return { data, version: result.etag };
}

export async function putAsset(name: string, file: File) {
  const root = localRoot();
  if (root) return writeLocalAsset(root, name, new Uint8Array(await file.arrayBuffer()));
  await put(assetPath(name), file, { access: "private", contentType: file.type, allowOverwrite: false });
}
export async function getAsset(name: string) {
  const root = localRoot();
  if (root) {
    const bytes = await readLocalAsset(root, name);
    return bytes ? new Blob([new Uint8Array(bytes)]).stream() : null;
  }
  if (!storageReady()) return null;
  const result = await get(assetPath(name), { access: "private" });
  return result?.statusCode === 200 ? result.stream : null;
}
