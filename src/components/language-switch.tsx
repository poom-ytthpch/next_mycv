"use client";
import { t, type Locale } from "@/lib/i18n";
export default function LanguageSwitch({ locale, confirmChange, portfolio = false }: { locale: Locale; confirmChange?: string; portfolio?: boolean }) {
  return (
    <span role="group" className="language-switch" aria-label={t(locale, "Language")}>
      {(["en", "th"] as const).map(next => (
        <a key={next} href={portfolio ? "/" + next : "?lang=" + next} lang={next}
          aria-current={locale === next ? "true" : undefined}
          title={t(locale, next === "en" ? "Switch to English" : "Switch to Thai")}
          aria-label={t(locale, next === "en" ? "Switch to English" : "Switch to Thai")}
          onClick={event => {
            if (locale === next) { event.preventDefault(); return; }
            if (confirmChange && !window.confirm(confirmChange)) { event.preventDefault(); return; }
            if (window.location.hash) {
              event.preventDefault();
              window.location.assign((portfolio ? "/" + next : "?lang=" + next) + window.location.hash);
            }
          }}>{next.toUpperCase()}</a>
      ))}
    </span>
  );
}
