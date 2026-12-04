import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
export const sessionCookie = "__Host-portfolio-admin";
export const sessionLifetime = 8 * 60 * 60 * 1000;
const attemptWindow = 5 * 60 * 1000;
const maxFailures = 10;
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
export class AdminSessions {
  private sessions = new Map<string, number>();
  private failures: number[] = [];
  limited(now = Date.now()) {
    this.failures = this.failures.filter(time => now - time < attemptWindow);
    return this.failures.length >= maxFailures;
  }
  fail(now = Date.now()) {
    if (!this.limited(now)) this.failures.push(now);
  }
  issue(now = Date.now()) {
    this.failures = [];
    for (const [key, expires] of this.sessions) if (expires <= now) this.sessions.delete(key);
    while (this.sessions.size >= 16) this.sessions.delete(this.sessions.keys().next().value!);
    const token = randomBytes(32).toString("hex");
    this.sessions.set(hash(token), now + sessionLifetime);
    return token;
  }
  valid(token: string | undefined, now = Date.now()) {
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return false;
    const key = hash(token);
    const expires = this.sessions.get(key);
    if (!expires) return false;
    if (expires <= now) { this.sessions.delete(key); return false; }
    return true;
  }
  revoke(token: string | undefined) {
    if (token && /^[a-f0-9]{64}$/.test(token)) this.sessions.delete(hash(token));
  }
}
const globals = globalThis as typeof globalThis & { __portfolioAdminSessions?: AdminSessions };
export const sessions = globals.__portfolioAdminSessions ??= new AdminSessions();
export function sessionToken(request: Request) {
  const matches = (request.headers.get("cookie") ?? "").split(";").map(v => v.trim()).filter(v => v.startsWith(sessionCookie + "="));
  return matches.length === 1 ? matches[0].slice(sessionCookie.length + 1) : undefined;
}
export function configuredCredentials() {
  return { username: process.env.ADMIN_USERNAME?.replace(/\r?\n$/, ""), password: process.env.ADMIN_PASSWORD?.replace(/\r?\n$/, "") };
}
export function credentialsMatch(user: unknown, pass: unknown, username: string | undefined, password: string | undefined) {
  if (!username || !password || password.length < 16 || typeof user !== "string" || typeof pass !== "string" || user.length > 128 || pass.length > 512) return false;
  const digest = (v: string) => Buffer.from(hash(v), "hex");
  const userMatches = timingSafeEqual(digest(user), digest(username));
  const passMatches = timingSafeEqual(digest(pass), digest(password));
  return userMatches && passMatches;
}
export function sameOrigin(request: Request, origin = process.env.ADMIN_ORIGIN) {
  return Boolean(origin && origin.startsWith("https://") && request.headers.get("origin") === origin);
}
export function sessionCookieHeader(token: string, maxAge = sessionLifetime / 1000) {
  return sessionCookie + "=" + token + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" + maxAge;
}
