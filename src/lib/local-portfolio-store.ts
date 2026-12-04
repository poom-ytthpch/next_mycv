import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { join } from "node:path";

export class PortfolioConflict extends Error {}
const versionOf = (value: string) => createHash("sha256").update(value).digest("hex");
const missing = (error: unknown) => (error as NodeJS.ErrnoException).code === "ENOENT";
let queue: Promise<unknown> = Promise.resolve();
function serialize<T>(action: () => Promise<T>): Promise<T> {
  const next = queue.then(action, action);
  queue = next.catch(() => undefined);
  return next;
}
function assetFile(root: string, name: string) {
  if (!/^[a-f0-9-]{36}\.(png|jpg|webp|pdf)$/.test(name)) throw new Error("Invalid asset name");
  return join(root, "assets", name);
}
export async function readLocalManifest(root: string) {
  try {
    const raw = await readFile(join(root, "content.json"), "utf8");
    return { raw, version: versionOf(raw) };
  } catch (error) {
    if (missing(error)) return null;
    throw error;
  }
}
async function atomicWrite(root: string, name: string, value: string) {
  const temp = join(root, "." + randomUUID() + ".tmp");
  await writeFile(temp, value, { flag: "wx", mode: 0o600, flush: true });
  await rename(temp, join(root, name));
}
// The deployment is intentionally single-replica/Recreate; serialize manifest writers in one Node process.
export async function writeLocalManifest(root: string, value: string, expected: string | null) {
  return serialize(async () => {
    await mkdir(root, { recursive: true, mode: 0o700 });
    const current = await readLocalManifest(root);
    if ((current?.version ?? null) !== expected) throw new PortfolioConflict("Another edit was published");
    if (current) await atomicWrite(root, "content.previous.json", current.raw);
    await atomicWrite(root, "content.json", value);
    return versionOf(value);
  });
}
export async function writeLocalAsset(root: string, name: string, bytes: Uint8Array) {
  await mkdir(join(root, "assets"), { recursive: true, mode: 0o700 });
  await writeFile(assetFile(root, name), bytes, { flag: "wx", mode: 0o600, flush: true });
}
export async function readLocalAsset(root: string, name: string) {
  try { return await readFile(assetFile(root, name)); }
  catch (error) { if (missing(error)) return null; throw error; }
}
