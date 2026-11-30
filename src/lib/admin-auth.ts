import { createHash, timingSafeEqual } from "node:crypto";

export function adminConfigured(username: string | undefined, password: string | undefined) {
  return Boolean(username && !username.includes(":") && password && password.length >= 16);
}

export function validAdmin(header: string | null, username: string | undefined, password: string | undefined) {
  if (!adminConfigured(username, password) || !header?.startsWith("Basic ") || header.length > 4096) return false;
  const supplied = Buffer.from(header.slice(6), "base64").toString("utf8");
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(supplied), digest(username + ":" + password));
}
