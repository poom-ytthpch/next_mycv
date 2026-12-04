import type { Metadata } from "next";
import AdminEditor from "./editor";
import { t } from "@/lib/i18n";
import { requestLocale } from "@/lib/request-locale";
export async function generateMetadata(): Promise<Metadata> {
  return { title: t(await requestLocale(), "Portfolio Admin"), robots: { index: false, follow: false }, alternates: null };
}
export default async function AdminPage() {
  return <AdminEditor locale={await requestLocale()} />;
}
