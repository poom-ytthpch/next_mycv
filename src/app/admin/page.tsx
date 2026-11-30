import type { Metadata } from "next";
import AdminEditor from "./editor";

export const metadata: Metadata = {
  title: "Portfolio Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminEditor />;
}
