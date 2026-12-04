import type { Metadata } from "next";
import "./globals.css";
import { Poppins } from "next/font/google";
import ThemeProvider from "@/components/theme-provider";
import LocaleProvider from "@/components/locale-provider";
import { t } from "@/lib/i18n";
import { requestLocale } from "@/lib/request-locale";
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });
export async function generateMetadata(): Promise<Metadata> {
  const locale = await requestLocale();
  const title = t(locale, "Yutthapichai Chaiwong | Full-Stack Software Engineer");
  const description = t(locale, "Full-stack software engineering portfolio focused on enterprise applications, data integration and industrial IoT.");
  return {
    metadataBase: new URL("https://poom-ytthpch.info"),
    title, description,
    alternates: { canonical: "/?lang=" + locale, languages: { en: "/?lang=en", th: "/?lang=th", "x-default": "/?lang=en" } },
    openGraph: { title, description, type: "website", locale: locale === "th" ? "th_TH" : "en_US", alternateLocale: [locale === "th" ? "en_US" : "th_TH"], url: "/?lang=" + locale },
    icons: { icon: "/yc_icon_2.png", shortcut: "/yc_icon_2.png", apple: "/yc_icon_2.png" },
  };
}
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await requestLocale();
  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={poppins.className}>
        <LocaleProvider locale={locale}><ThemeProvider>{children}</ThemeProvider></LocaleProvider>
      </body>
    </html>
  );
}
