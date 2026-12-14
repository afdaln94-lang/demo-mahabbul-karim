import type { Metadata } from "next";
import { AdminPortalClient } from "@/components/AdminPortalClient";

export const metadata: Metadata = {
  title: "Dashboard Admin — PT Safar Mulia Nusantara (SM Tour & Travel)",
  description:
    "Panel manajemen internal PT Safar Mulia Nusantara Kabupaten Bone untuk mengelola jamaah, katalog paket Umrah & Haji, mitra agen, dan pencairan ujrah.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminPortalClient />;
}
