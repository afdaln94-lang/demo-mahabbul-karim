"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { PACKAGES, TravelPackage } from "@/lib/mockData";
import {
  clearActiveReferral,
  getActiveReferral,
  markReferralClickedInSession,
  normalizeReferralCode,
  saveVerifiedReferral,
  StoredReferral,
} from "@/lib/storage";
import {
  DbPaket,
  mapDbPaketToTravelPackage,
  supabase,
} from "@/lib/supabase";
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
  const [packages, setPackages] = useState<TravelPackage[]>(PACKAGES);
  const [loadingPackages, setLoadingPackages] = useState<boolean>(true);
  const [selectedPackageId, setSelectedPackageId] = useState<string>(
    PACKAGES[0].id
  );
  const [activeReferral, setActiveReferral] = useState<StoredReferral | null>(
    null
  );

  const fetchActivePackages = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("paket")
        .select("*")
        .eq("aktif", true)
        .order("created_at", { ascending: true });

      if (!error && data && data.length > 0) {
        const mapped = (data as DbPaket[]).map(mapDbPaketToTravelPackage);
        setPackages(mapped);
        setSelectedPackageId((currentId) =>
          mapped.some((p) => p.id === currentId) ? currentId : mapped[0].id
        );
      } else if (!error && data && data.length === 0) {
        setPackages([]);
      }
    } catch {
      // Pertahankan data tampilan agar halaman tetap nyaman dibaca saat offline
    } finally {
      setLoadingPackages(false);
    }
  }, []);

  // Ambil daftar paket dari Supabase & dengarkan pembaruan realtime
  useEffect(() => {
    fetchActivePackages();

    const channel = supabase
      .channel("public-paket-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "paket" },
        () => {
          fetchActivePackages();
        }
      )
      .subscribe();

    const handleFocus = () => {
      fetchActivePackages();
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      supabase.removeChannel(channel);
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchActivePackages]);

  // Pelacakan Referral (?ref=KODEAGEN) ke tabel `agen` + RPC `increment_klik_agen` sekali per sesi
  useEffect(() => {
    let cancelled = false;

    async function syncReferral() {
      const refFromUrl = searchParams.get("ref");
      if (refFromUrl && refFromUrl.trim().length > 0) {
        const normalized = normalizeReferralCode(refFromUrl);
        if (normalized) {
          const { data: agenRow } = await supabase
            .from("agen")
            .select("id, kode_agen, nama_lengkap, status")
            .ilike("kode_agen", normalized)
            .maybeSingle();

          if (!cancelled && agenRow) {
            const saved = saveVerifiedReferral({
              agenId: agenRow.id,
              code: agenRow.kode_agen,
              agentName: agenRow.nama_lengkap,
            });
            setActiveReferral(saved);

            // Panggil RPC increment_klik_agen hanya sekali per sesi browser agar tidak spam
            if (markReferralClickedInSession(agenRow.kode_agen)) {
              await supabase.rpc("increment_klik_agen", {
                p_kode: agenRow.kode_agen,
              });
            }
            return;
          }
        }
      }

      if (!cancelled) {
        setActiveReferral(getActiveReferral());
      }
    }

    syncReferral();
    return () => {
      cancelled = true;
    };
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

  const featuredPackage =
    packages.find((p) => p.category === "umrah") ?? packages[0];

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header onNavigateForm={() => scrollToElement("daftar-seat")} />

      <main className="flex-1">
        <HeroSection
          onClickWhatsappCta={() => scrollToElement("daftar-seat")}
          onClickCalculatorCta={() => scrollToElement("kalkulator-tabungan")}
          activeReferralLabel={activeReferralLabel}
          featuredPackage={featuredPackage}
        />

        <DepartureFlowSection />

        <PackagesSection
          packages={packages}
          loading={loadingPackages}
          selectedPackageId={selectedPackageId}
          onSelectPackage={handleSelectPackage}
        />

        <SavingsCalculator
          packages={packages}
          onApplyPackageToForm={handleSelectPackage}
        />

        <GalleryAndTestimonials />

        <PreWhatsappForm
          packages={packages}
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
