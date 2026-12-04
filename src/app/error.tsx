"use client";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/locale-provider";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const locale = useLocale();
  return (
    <main className="site-shell locale-error-page">
      <h1>{t(locale, "Something went wrong")}</h1>
      <p>{t(locale, "Please try again or return to the homepage.")}</p>
      <div className="hero-actions">
        <button onClick={reset} className="action action-primary">{t(locale, "Try again")}</button>
        <a href={"/?lang=" + locale} className="action action-secondary">{t(locale, "Back to homepage")}</a>
      </div>
    </main>
  );
}
