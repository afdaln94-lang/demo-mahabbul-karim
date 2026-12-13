"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PACKAGES, TravelPackage } from "@/lib/mockData";
import {
  clearActiveReferral,
  getActiveReferral,
  incrementReferralClick,
  saveReferralCode,
  StoredReferral,
} from "@/lib/storage";
import { DepartureFlowSection } from "./DepartureFlowSection";
import { Footer } from "./Footer";
import { GalleryAndTestimonials } from "./GalleryAndTestimonials";
import { Header } from "./Header";
import { HeroSection } from "./HeroSection";
import { PackagesSection } from "./PackagesSection";
import { PreWhatsappForm } from "./PreWhatsappForm";
import { SavingsCalculator } from "./SavingsCalculator";

export function HomeClient() {
  const searchParams = useSearchParams();
  const [selectedPackageId, setSelectedPackageId] = useState<string>(
    PACKAGES[0].id
  );
  const [activeReferral, setActiveReferral] = useState<StoredReferral | null>(
    null
  );
  const trackedRefParam = useRef<string | null>(null);

  useEffect(() => {
    const refFromUrl = searchParams.get("ref");
    if (refFromUrl && refFromUrl.trim().length > 0) {
      const saved = saveReferralCode(refFromUrl);
      if (saved) {
        setActiveReferral(saved);
        // Cegah double count pada React StrictMode di dev untuk parameter yang sama
        if (trackedRefParam.current !== saved.code) {
          trackedRefParam.current = saved.code;
          incrementReferralClick(saved.code);
        }
        return;
      }
    }

    // Jika tidak ada ?ref baru di URL, baca referral aktif yang masih berlaku (30 hari)
    const existing = getActiveReferral();
    setActiveReferral(existing);
  }, [searchParams]);

  function scrollToElement(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleSelectPackage(pkg: TravelPackage) {
    setSelectedPackageId(pkg.id);
    scrollToElement("daftar-seat");
  }

  function handleClearReferral() {
    clearActiveReferral();
    setActiveReferral(null);
  }

  const activeReferralLabel = activeReferral
    ? activeReferral.agentName !== activeReferral.code
      ? `${activeReferral.agentName} (${activeReferral.code})`
      : activeReferral.code
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header onNavigateForm={() => scrollToElement("daftar-seat")} />

      <main className="flex-1">
        <HeroSection
          onClickWhatsappCta={() => scrollToElement("daftar-seat")}
          onClickCalculatorCta={() => scrollToElement("kalkulator-tabungan")}
          activeReferralLabel={activeReferralLabel}
        />

        <DepartureFlowSection />

        <PackagesSection
          selectedPackageId={selectedPackageId}
          onSelectPackage={handleSelectPackage}
        />

        <SavingsCalculator onApplyPackageToForm={handleSelectPackage} />

        <GalleryAndTestimonials />

        <PreWhatsappForm
          selectedPackageId={selectedPackageId}
          onChangePackageId={setSelectedPackageId}
          activeReferral={activeReferral}
          onClearReferral={handleClearReferral}
        />
      </main>

      <Footer />
    </div>
  );
}
