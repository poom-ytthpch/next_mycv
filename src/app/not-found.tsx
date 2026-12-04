import LanguageSwitch from "@/components/language-switch";
import { t } from "@/lib/i18n";
import { requestLocale } from "@/lib/request-locale";
export default async function NotFound() {
  const locale = await requestLocale();
  return (
    <main className="site-shell locale-error-page">
      <LanguageSwitch locale={locale} />
      <p className="eyebrow">404</p>
      <h1>{t(locale, "Page not found")}</h1>
      <p>{t(locale, "The page you requested could not be found.")}</p>
      <a href={"/?lang=" + locale} className="action action-primary">{t(locale, "Back to homepage")}</a>
    </main>
  );
}
