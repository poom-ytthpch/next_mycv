import { t } from "@/lib/i18n";
import { requestLocale } from "@/lib/request-locale";
import Image from "next/image";
import { ArrowDownToLine, ArrowUpRight, FileText, Code2, Network, Cpu, Cloud } from "lucide-react";
import { DM_Sans, Syne, IBM_Plex_Mono, Noto_Sans_Thai } from "next/font/google";
import { FaGithub } from "react-icons/fa";
import MenuBar from "@/components/menu-bar";
import MyProjects from "@/components/Projects";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";

import { publicPortfolio } from "@/lib/portfolio-store";

const sans = DM_Sans({ subsets: ["latin"], variable: "--font-tech-sans", display: "swap" });
const display = Syne({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-tech-display", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-tech-mono", display: "swap" });
const thai = Noto_Sans_Thai({ subsets: ["thai"], variable: "--font-tech-thai", display: "swap" });

export const dynamic = "force-dynamic";

export default async function Home() {
  const locale = await requestLocale();
  const { projects } = await publicPortfolio();
  const capabilities = [
    { icon: Code2, label: t(locale, "Full-stack applications"), stack: "TypeScript · NestJS · React · Next.js" },
    { icon: Network, label: t(locale, "Distributed systems & data"), stack: "Microservices · Kafka · RabbitMQ · ETL" },
    { icon: Cloud, label: t(locale, "Data Engineering, Cloud & DevOps"), stack: "Azure · Docker · Kubernetes · CI/CD" },
    { icon: Cpu, label: t(locale, "Industrial IoT"), stack: "ESP32 · MQTT · Modbus · OTA" },
  ];
  return (
    <div className={["portfolio-public", sans.variable, display.variable, mono.variable, thai.variable].join(" ")}>
      <a href="#main" className="skip-link">{t(locale, "Skip to content")}</a>
      <MenuBar locale={locale} />
      <main id="main" className="site-shell">
        <section id="about" className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> {t(locale, "SOFTWARE ENGINEER · THAILAND")}</p>
            <h1><span className="hero-name-first">{t(locale, "Yutthapichai")}</span><span className="hero-name-last">{t(locale, "Chaiwong")}</span></h1>
            <p className="hero-role">{t(locale, "Full-Stack Software Engineer")}</p>
            <p className="hero-description">
              {t(locale, "5+ years of experience building enterprise applications, backend microservices, event-driven data integrations and industrial IoT platforms. Focused on reliable production systems, scalable APIs and cloud-native deployments across UAT and Production (PRD).")}
            </p>
            <div className="hero-actions">
              <a href="/YutthapichaiCV.pdf" download="Yutthapichai_Chaiwong_CV.pdf" className="action action-primary">
                <ArrowDownToLine size={18} aria-hidden="true" /> {t(locale, "Download Resume")}
              </a>
              <a href="/Yutthapichai-Cover-Letter.pdf" download className="action action-secondary">
                <FileText size={18} aria-hidden="true" /> {t(locale, "Cover Letter")}
              </a>
              <a href="https://github.com/poom-ytthpch" target="_blank" rel="noopener noreferrer" className="action action-quiet">
                <FaGithub size={18} aria-hidden="true" /> GitHub <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
          <aside className="hero-visual hero-terminal" aria-label={t(locale, "Areas of expertise")}>
            <div className="terminal-profile">
              <div className="portrait-frame">
                <Image unoptimized src="/images/yutthapichai.png" alt={t(locale, "Yutthapichai Chaiwong")} width={96} height={96} priority className="portrait-image" />
              </div>
              <div className="portrait-caption"><span>{t(locale, "YUTTHAPICHAI CHAIWONG")}</span><span>{t(locale, "Full-stack · Backend · IoT")}</span></div>
            </div>
            <div className="terminal-header">
              <span className="terminal-dots" aria-hidden="true"><i /><i /><i /></span>
              <span>core-capabilities.json</span>
              <Code2 size={15} aria-hidden="true" />
            </div>
            <ul className="terminal-list">
              {capabilities.map(({ icon: Icon, label, stack }) => (
                <li key={label} className="terminal-row">
                  <span className="terminal-icon"><Icon size={19} aria-hidden="true" /></span>
                  <div><strong>{label}</strong><span>{stack}</span></div>
                </li>
              ))}
            </ul>
            <div className="terminal-stats">
              <div><strong>5+</strong><span>{t(locale, "Years of experience")}</span></div>
              <div><strong>{String(projects.length).padStart(2, "0")}</strong><span>{t(locale, "Projects")}</span></div>
            </div>
          </aside>
        </section>
        <div className="focus-strip" aria-label={t(locale, "Areas of expertise")}>
          <span>01 <strong>{t(locale, "Full-stack applications")}</strong></span>
          <span>02 <strong>{t(locale, "Distributed systems & data")}</strong></span>
          <span>03 <strong>{t(locale, "Industrial IoT")}</strong></span>
        </div>
        <MyProjects projects={projects} locale={locale} />
        <Skills locale={locale} />
        <Contact locale={locale} />
      </main>
      <footer className="site-footer">
        <div className="site-shell footer-inner">
          <span>{t(locale, "Yutthapichai Chaiwong · Software Engineer")}</span>
          <a href="#about" className="text-link">{t(locale, "Back to top ↑")}</a>
        </div>
      </footer>
    </div>
  );
}
