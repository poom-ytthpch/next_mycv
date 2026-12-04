"use client";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";
import LanguageSwitch from "./language-switch";

export default function MenuBar({ locale }: { locale: Locale }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <header className="site-header">
      <div className="site-shell nav-inner">
        <a href="#about" className="wordmark" aria-label={t(locale, "Yutthapichai home")}>
          <span className="wordmark-symbol">YC</span><span className="wordmark-name">{t(locale, "Yutthapichai")}<span>.</span></span>
        </a>
        <nav className="nav-links" aria-label={t(locale, "Main navigation")}>
          <a href="#projects">{t(locale, "Projects")}</a>
          <a href="#skills">{t(locale, "Skills")}</a>
          <a href="#contact">{t(locale, "Contact")}</a>
          <LanguageSwitch locale={locale} portfolio />
          <button type="button" className="theme-toggle" onClick={() => setTheme(dark ? "light" : "dark")} aria-label={t(locale, dark ? "Switch to light theme" : "Switch to dark theme")} title={t(locale, dark ? "Light theme" : "Dark theme")} disabled={!mounted}>
            {dark ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
          </button>
        </nav>
      </div>
    </header>
  );
}
