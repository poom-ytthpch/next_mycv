"use client";
import { t, type Locale } from "@/lib/i18n";

import Image from "next/image";
import type { Project } from "@/lib/portfolio-data";
import { FaGithub } from "react-icons/fa";
import { ExternalLink, Globe, Lock, X, Maximize2 } from "lucide-react";
import { JSX, useEffect, useRef, useState } from "react";
import {
  SiNextdotjs,
  SiNodedotjs,
  SiMqtt,
  SiNestjs,
  SiTailwindcss,
  SiMysql,
  SiReact,
  SiArduino,
  SiPlatformio,
  SiMariadb,
  SiDocker,
  SiPm2,
  SiPrisma,
  SiApachekafka,
  SiTrpc,
  SiRedis,
  SiNginx,
  SiAntdesign,
} from "react-icons/si";

// Bundled screenshots have pre-generated, browser-native thumbnails. Avoid
// runtime Next image optimization errors on fresh cache misses (400 responses).
const thumbnailFor = (src: string) => {
  const match = /^\/images\/(matchchemical|doccharge|booklibrary)\/([0-9]{2})\.png$/.exec(src);
  return match ? "/images/thumbnails/" + match[1] + "/" + match[2] + ".jpg" : src;
};
const size = 22;

const stackIcons: { [key: string]: JSX.Element } = {
  NextJS: <SiNextdotjs size={size} />,
  NodeJS: <SiNodedotjs size={size} />,
  NestJS: <SiNestjs size={size} />,
  MQTT: <SiMqtt size={size} />,
  Tailwind: <SiTailwindcss size={size} />,
  MySQL: <SiMysql size={size} />,
  React: <SiReact size={size} />,
  Arduino: <SiArduino size={size} />,
  PlatformIO: <SiPlatformio size={size} />,
  MariaDB: <SiMariadb size={size} />,
  Docker: <SiDocker size={size} />,
  PM2: <SiPm2 size={size} />,
  Prisma: <SiPrisma size={size} />,
  Kafka: <SiApachekafka size={size} />,
  Grpc: <SiTrpc size={size} />,
  Redis: <SiRedis size={size} />,
  Nginx: <SiNginx size={size} />,
  AntD: <SiAntdesign size={size} />,
};


export default function MyProjects({ projects, locale }: { projects: Project[]; locale: Locale }) {
  const [activeImage, setActiveImage] = useState<{ src: string; alt: string } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (activeImage && dialog && !dialog.open) dialog.showModal();
  }, [activeImage]);
  const closeGallery = () => {
    dialogRef.current?.close();
    setActiveImage(null);
  };

  return (
    <section id="projects" className="portfolio-section">
      <div className="section-heading">
        <div><p className="eyebrow">{t(locale, "01 / SELECTED WORK")}</p><h2>{t(locale, "Projects & experience.")}</h2></div>
        <p>{t(locale, "Enterprise systems, data platforms and independent engineering projects.")}</p>
      </div>
      <div className="project-grid">
        {projects.map((project, index) => (
          <article key={project.name} className={"project-card" + (project.images.length > 8 || (index > 0 && projects[index - 1].images.length > 8 && !project.images.length) ? " project-card-visual" : "")}>
            <div className="project-topline">
              <span className="project-number">{String(index + 1).padStart(2, "0")}</span>
              {project.private ? <span className="project-status"><Lock size={14} aria-hidden="true" /> {t(locale, "Private source")}</span> : <span className="project-status">{t(locale, "Public project")}</span>}
            </div>
            <h3>{locale === "th" ? project.nameTh || project.name : project.name}</h3>
            {project.employment && <p className="project-status mt-2">{t(locale, project.employment)}</p>}
            <p className="project-description">{locale === "th" ? project.descriptionTh || project.description : project.description}</p>
            <ul className="stack-list" aria-label={t(locale, "Technology stack")}>
              {project.stacks.map((stack) => (
                <li key={stack} className="stack-chip">
                  {stackIcons[stack] && <span aria-hidden="true">{stackIcons[stack]}</span>}{stack}
                </li>
              ))}
            </ul>
            {project.images.length > 0 && (
              <div className="project-gallery" aria-label={t(locale, "Screenshots of") + " " + (locale === "th" ? project.nameTh || project.name : project.name)}>
                {project.images.map((img, i) => {
                  const alt = (locale === "th" ? project.nameTh || project.name : project.name) + " " + t(locale, "screenshot") + " " + (i + 1);
                  return (
                    <button key={img} type="button" className="gallery-thumb" onClick={() => setActiveImage({ src: img, alt })} aria-label={t(locale, "Enlarge") + " " + alt}>
                      <Image unoptimized src={thumbnailFor(img)} alt={alt} fill sizes="(max-width: 600px) 220px, 260px" className="gallery-image" />
                      <span className="gallery-expand"><Maximize2 size={15} aria-hidden="true" /></span>
                    </button>
                  );
                })}
              </div>
            )}
            {((!project.private && project.github) || Boolean(project.links?.length)) && (
              <div className="project-links">
                {Boolean(project.links?.length) && (
                  <div className="project-live-links">
                    <div className="project-live-heading"><Globe size={17} aria-hidden="true" /><span>{t(locale, "Live websites")}</span></div>
                    <p className="project-live-description">{t(locale, "Explore the actual websites and applications.")}</p>
                    <div className="project-live-actions">
                      {project.links?.map((link) => (
                        <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="project-live-action">
                          <span className="project-live-copy">
                            <span className="project-live-label">{locale === "th" ? link.labelTh || link.label : link.label}</span>
                            <span className="project-live-cta">{t(locale, "Visit website")} <span className="sr-only">{t(locale, "(opens in a new tab)")}</span></span>
                          </span>
                          <ExternalLink size={19} aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                {!project.private && project.github && <a href={project.github} target="_blank" rel="noopener noreferrer" className="text-link"><FaGithub size={16} aria-hidden="true" /> {t(locale, "View on GitHub")} <ExternalLink size={14} aria-hidden="true" /></a>}
              </div>
            )}
          </article>
        ))}
      </div>
      <dialog ref={dialogRef} className="gallery-dialog" aria-label={t(locale, "Project screenshot preview")} onClose={() => setActiveImage(null)} onClick={(event) => { if (event.target === event.currentTarget) closeGallery(); }}>
        {activeImage && <div className="gallery-preview">
          <button type="button" className="gallery-close" onClick={closeGallery} aria-label={t(locale, "Close screenshot")}><X size={22} aria-hidden="true" /></button>
          <Image unoptimized src={activeImage.src} alt={activeImage.alt} width={1200} height={800} className="preview-image" />
          <p>{activeImage.alt}</p>
        </div>}
      </dialog>
    </section>
  );
}
