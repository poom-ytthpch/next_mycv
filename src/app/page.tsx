import { t } from "@/lib/i18n";
import { requestLocale } from "@/lib/request-locale";
import Image from "next/image";
import { ArrowDownToLine, ArrowUpRight, FileText } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import MenuBar from "@/components/menu-bar";
import MyProjects from "@/components/Projects";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";

import { publicPortfolio } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

export default async function Home() {
  const locale = await requestLocale();
  const { projects } = await publicPortfolio();
  return (
    <>
      <a href="#main" className="skip-link">{t(locale, "Skip to content")}</a>
      <MenuBar locale={locale} />
      <main id="main" className="site-shell">
        <section id="about" className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> {t(locale, "SOFTWARE ENGINEER · THAILAND")}</p>
            <h1>{t(locale, "Hi, I’m")}<br /><span>{t(locale, "Yutthapichai.")}</span></h1>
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
          <div className="hero-visual">
            <div className="portrait-frame">
              <Image unoptimized src="/images/yutthapichai.png" alt={t(locale, "Yutthapichai Chaiwong")} width={400} height={400} priority className="portrait-image" />
            </div>
            <div className="portrait-caption"><span>{t(locale, "YUTTHAPICHAI CHAIWONG")}</span><span>{t(locale, "Full-stack · Backend · IoT")}</span></div>
          </div>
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
    </>
  );
}
