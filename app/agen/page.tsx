import type { Metadata } from "next";
import { AgentPortalClient } from "@/components/AgentPortalClient";

export const metadata: Metadata = {
  title: "Portal Mitra Syiar (Mode Demo) — PT Mahabbul Karim (MK Tour & Travel)",
  description:
    "Simulasi Portal Mitra / Agen PT Mahabbul Karim Kabupaten Bone untuk melacak klik link referral, daftar calon jamaah, dan estimasi ujrah.",
};

export default function AgentPortalPage() {
  return <AgentPortalClient />;
}
