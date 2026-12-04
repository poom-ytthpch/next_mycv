"use client";
import { t, errorMessage, translateKnown, type Locale } from "@/lib/i18n";
import LanguageSwitch from "@/components/language-switch";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import type { PortfolioData, Project } from "@/lib/portfolio-data";
import { MAX_UPLOAD_SIZE } from "@/lib/portfolio-validation";

type Snapshot = { data: PortfolioData; version: string | null };
const endpoint = "/api/admin/portfolio";

async function api<T>(body?: FormData): Promise<T> {
  const response = await fetch(endpoint, {
    method: body ? "POST" : "GET",
    credentials: "same-origin",
    body,
    cache: "no-store",
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error ?? "Request failed (" + response.status + ").");
  return result as T;
}

function newProject(): Project {
  return { name: "", description: "", github: "", private: true, stacks: [], images: [], links: [] };
}
const message = (error: unknown) => error instanceof Error ? error.message : "Request failed.";

export default function AdminEditor({ locale }: { locale: Locale }) {
  const [auth, setAuth] = useState(false);
  useEffect(() => {
    let active = true;
    api<Snapshot>().then(next => { if (active) { setAuth(true); setSnapshot(next); setProjects(next.data.projects); } }).catch(() => {});
    return () => { active = false; };
  }, []);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    setStatus("");
    try { await action(); }
    catch (cause) { setError(message(cause)); }
    finally { setBusy(false); }
  }

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    void run(async () => {
      const response = await fetch("/api/admin/session", {
        method: "POST", credentials: "same-origin", cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: fields.get("username"), password: fields.get("password") }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error ?? "Request failed.");
      const next = result as Snapshot;
      setAuth(true);
      setSnapshot(next);
      setProjects(next.data.projects);
      setDirty(false);
      form.reset();
    });
  }

  function logout() {
    if (dirty && !window.confirm(t(locale, "Discard unpublished project changes?"))) return;
    void run(async () => {
      const response = await fetch("/api/admin/session", { method: "DELETE", credentials: "same-origin", cache: "no-store" });
      if (!response.ok) throw new Error("Request failed.");
      setAuth(false);
      setSnapshot(null);
      setProjects([]);
      setDirty(false);
    });
  }

  function change(index: number, patch: Partial<Project>) {
    setProjects(previous => previous.map((project, i) => i === index ? { ...project, ...patch } : project));
    setDirty(true);
  }

  function move(index: number, direction: number) {
    setProjects(previous => {
      const next = [...previous];
      const target = index + direction;
      if (target < 0 || target >= next.length) return previous;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setDirty(true);
  }

  function fileForm(action: "resume" | "image", file: File) {
    if (!file.size || file.size > MAX_UPLOAD_SIZE) throw new Error("File size must be between 1 byte and 4 MB.");
    const body = new FormData();
    body.set("action", action);
    body.set("version", snapshot?.version ?? "");
    body.set("file", file);
    return body;
  }

  function uploadResume(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get("resume");
    if (!(file instanceof File)) return;
    void run(async () => {
      const next = await api<Snapshot>( fileForm("resume", file));
      setSnapshot(next);
      form.reset();
      setStatus("Resume published. The public download link now serves the uploaded PDF.");
    });
  }

  function uploadImage(index: number, file: File) {
    void run(async () => {
      const result = await api<{ path: string }>( fileForm("image", file));
      setProjects(previous => previous.map((project, i) => i === index ? { ...project, images: [...project.images, result.path] } : project));
      setDirty(true);
      setStatus("Image uploaded. Publish projects to show it on your portfolio.");
    });
  }

  function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const body = new FormData();
      body.set("action", "projects");
      body.set("version", snapshot?.version ?? "");
      body.set("projects", JSON.stringify(projects));
      const next = await api<Snapshot>( body);
      setSnapshot(next);
      setProjects(next.data.projects);
      setDirty(false);
      setStatus("Projects published successfully.");
    });
  }

  return (
    <main className="site-shell admin-shell">
      <header className="admin-header">
        <div><p className="eyebrow">{t(locale, "PORTFOLIO ADMIN")}</p><h1>{t(locale, "Manage your portfolio.")}</h1></div>
        <div className="admin-actions">
          <LanguageSwitch locale={locale} confirmChange={dirty ? t(locale, "Discard unpublished project changes?") : undefined} />
          <Link href={"/" + locale} className="action action-secondary">{t(locale, "View website")}</Link>
          {auth && <button type="button" onClick={logout} disabled={busy} className="action action-secondary">{t(locale, "Sign out")}</button>}
        </div>
      </header>
      {error && <p role="alert" className="admin-message admin-error">{errorMessage(locale, error)}</p>}
      {status && <p role="status" className="admin-message">{translateKnown(locale, status)}</p>}
      {!auth || !snapshot ? (
        <form onSubmit={login} className="admin-panel admin-login">
          <h2>{t(locale, "Sign in")}</h2>
          <p>{t(locale, "Use the configured admin credentials.")}</p>
          <label>{t(locale, "Username")}<input name="username" autoComplete="username" required maxLength={128} /></label>
          <label>{t(locale, "Password")}<input name="password" type="password" autoComplete="current-password" required maxLength={512} /></label>
          <button className="action action-primary" disabled={busy}>{t(locale, busy ? "Signing in…" : "Sign in")}</button>
        </form>
      ) : (
        <>
          <section className="admin-panel">
            <h2>{t(locale, "Resume")}</h2>
            <p>{t(locale, snapshot.data.resume ? "An uploaded PDF is live." : "The bundled PDF is live.")} {t(locale, "Uploading a new PDF publishes it immediately.")}</p>
            <a href="/YutthapichaiCV.pdf" target="_blank" rel="noreferrer" className="text-link">{t(locale, "Download current resume")}</a>
            <form onSubmit={uploadResume} className="admin-actions admin-upload">
              <input type="file" name="resume" accept="application/pdf,.pdf" required disabled={busy} aria-label={t(locale, "Resume PDF")} />
              <button className="action action-primary" disabled={busy}>{t(locale, "Upload resume")}</button>
            </form>
            <p>{t(locale, "PDF only, maximum 4 MB.")}</p>
          </section>
          <form onSubmit={publish} className="admin-panel">
            <div className="admin-header">
              <div><h2>{t(locale, "Projects")} ({projects.length})</h2><p>{t(locale, dirty ? "Unpublished changes" : "Up to date")}</p></div>
              <div className="admin-actions">
                <button type="button" className="action action-secondary" disabled={busy || projects.length >= 40} onClick={() => { setProjects([...projects, newProject()]); setDirty(true); }}>{t(locale, "Add project")}</button>
                <button className="action action-primary" disabled={busy || !dirty}>{t(locale, busy ? "Working…" : "Publish projects")}</button>
              </div>
            </div>
            <fieldset disabled={busy} className="admin-projects">
              {projects.map((project, index) => (
                <details key={index} className="admin-project">
                  <summary>{index + 1}. {(locale === "th" ? project.nameTh || project.name : project.name) || t(locale, "New project")}</summary>
                  <div className="admin-fields">
                    <label>{t(locale, "Project name (English)")}<input value={project.name} onChange={event => change(index, { name: event.target.value })} maxLength={180} /></label>
                    <label>{t(locale, "Project name (Thai)")}<input lang="th" value={project.nameTh ?? ""} onChange={event => change(index, { nameTh: event.target.value })} maxLength={180} /></label>
                    <label>{t(locale, "Description (English)")}<textarea rows={4} value={project.description} onChange={event => change(index, { description: event.target.value })} maxLength={2500} /></label>
                    <label>{t(locale, "Description (Thai)")}<textarea lang="th" rows={4} value={project.descriptionTh ?? ""} onChange={event => change(index, { descriptionTh: event.target.value })} maxLength={2500} /></label>
                    <label>{t(locale, "Technology stack (comma-separated)")}<textarea rows={2} value={project.stacks.join(",")} onChange={event => change(index, { stacks: event.target.value.split(",") })} /></label>
                    <label>{t(locale, "GitHub URL")}<input type="url" value={project.github} onChange={event => change(index, { github: event.target.value })} maxLength={500} /></label>
                    <div className="admin-actions">
                      <label className="admin-checkbox"><input type="checkbox" checked={project.private} onChange={event => change(index, { private: event.target.checked })} /> {t(locale, "Private source")}</label>
                      <label className="admin-checkbox"><input type="checkbox" checked={project.employment === "Contract"} onChange={event => change(index, { employment: event.target.checked ? "Contract" : undefined })} /> {t(locale, "Contract")}</label>
                    </div>
                    <h3>{t(locale, "Project links")}</h3>
                    {(project.links ?? []).map((link, linkIndex) => (
                      <div className="admin-link-row" key={linkIndex}>
                        <input aria-label={t(locale, "Link label (English)")} placeholder={t(locale, "Label")} value={link.label} maxLength={80} onChange={event => change(index, { links: project.links?.map((l, i) => i === linkIndex ? { ...l, label: event.target.value } : l) })} />
                        <input lang="th" aria-label={t(locale, "Link label (Thai)")} placeholder={t(locale, "Label (Thai)")} value={link.labelTh ?? ""} maxLength={80} onChange={event => change(index, { links: project.links?.map((l, i) => i === linkIndex ? { ...l, labelTh: event.target.value } : l) })} />
                        <input aria-label={t(locale, "Link URL")} type="url" placeholder="https://…" value={link.href} maxLength={500} onChange={event => change(index, { links: project.links?.map((l, i) => i === linkIndex ? { ...l, href: event.target.value } : l) })} />
                        <button type="button" className="action action-secondary" onClick={() => change(index, { links: project.links?.filter((_, i) => i !== linkIndex) })}>{t(locale, "Remove")}</button>
                      </div>
                    ))}
                    <button type="button" className="action action-secondary admin-start" disabled={(project.links?.length ?? 0) >= 12} onClick={() => change(index, { links: [...(project.links ?? []), { label: "", href: "" }] })}>{t(locale, "Add link")}</button>
                    <h3>{t(locale, "Project images")}</h3>
                    <div className="admin-images">
                      {project.images.map((src, imageIndex) => (
                        <figure key={src}>
                          <Image unoptimized src={src} alt={(locale === "th" ? project.nameTh || project.name : project.name) + " " + t(locale, "image") + " " + (imageIndex + 1)} width={160} height={100} />
                          <button type="button" className="action action-secondary" onClick={() => change(index, { images: project.images.filter((_, i) => i !== imageIndex) })}>{t(locale, "Remove")}</button>
                        </figure>
                      ))}
                    </div>
                    <label>{t(locale, "Upload image (PNG, JPEG, WebP; up to 4 MB)")}
                      <input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy || project.images.length >= 24} onChange={event => {
                        const file = event.target.files?.[0];
                        event.target.value = "";
                        if (file) uploadImage(index, file);
                      }} />
                    </label>
                    <div className="admin-actions">
                      <button type="button" className="action action-secondary" disabled={index === 0} onClick={() => move(index, -1)}>{t(locale, "Move up")}</button>
                      <button type="button" className="action action-secondary" disabled={index === projects.length - 1} onClick={() => move(index, 1)}>{t(locale, "Move down")}</button>
                      <button type="button" className="action action-secondary" onClick={() => { if (window.confirm(t(locale, "Remove this project from the draft?"))) { setProjects(projects.filter((_, i) => i !== index)); setDirty(true); } }}>{t(locale, "Remove project")}</button>
                    </div>
                  </div>
                </details>
              ))}
            </fieldset>
            <div className="admin-actions"><button className="action action-primary" disabled={busy || !dirty}>{t(locale, "Publish projects")}</button></div>
          </form>
        </>
      )}
    </main>
  );
}
