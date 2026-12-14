import type { Metadata } from "next";
import { AgentPortalClient } from "@/components/AgentPortalClient";

export const metadata: Metadata = {
  title:
    "Portal Mitra Syiar (Simulasi) — PT Safar Mulia Nusantara (SM Tour & Travel)",
  description:
    "Simulasi Portal Mitra / Agen PT Safar Mulia Nusantara Kabupaten Bone untuk melacak klik link referral, daftar calon jamaah, dan estimasi ujrah.",
};

export default function AgentPortalPage() {
  return <AgentPortalClient />;
}
