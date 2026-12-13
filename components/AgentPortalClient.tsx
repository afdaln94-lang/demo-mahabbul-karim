"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Copy,
  ExternalLink,
  Link2,
  LogOut,
  MousePointerClick,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  COMPANY_INFO,
  DEMO_AGENT,
  formatRupiah,
  INITIAL_DEMO_LEADS,
  LeadRecord,
} from "@/lib/mockData";
import {
  getDemoAgentLoggedIn,
  getExtraReferralClicks,
  getLocalDemoLeads,
  resetAllDemoStorage,
  setDemoAgentLoggedIn,
} from "@/lib/storage";
import { BrandLogo } from "./BrandLogo";
import {
  FadeInSection,
  MotionButton,
  StaggerContainer,
  StaggerItem,
} from "./MotionPrimitives";

function formatShortDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function AgentPortalClient() {
  const prefersReduced = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [originUrl, setOriginUrl] = useState("https://mktourbone.demo");
  const [localLeads, setLocalLeads] = useState<LeadRecord[]>([]);
  const [extraClicks, setExtraClicks] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  function syncFromStorage() {
    setLocalLeads(getLocalDemoLeads());
    setExtraClicks(getExtraReferralClicks(DEMO_AGENT.code));
  }

  useEffect(() => {
    setOriginUrl(window.location.origin);
    setIsLoggedIn(getDemoAgentLoggedIn());
    syncFromStorage();
    setHydrated(true);

    const handleStorageOrFocus = () => {
      syncFromStorage();
    };
    window.addEventListener("storage", handleStorageOrFocus);
    window.addEventListener("focus", handleStorageOrFocus);
    return () => {
      window.removeEventListener("storage", handleStorageOrFocus);
      window.removeEventListener("focus", handleStorageOrFocus);
    };
  }, []);

  const combinedLeads = useMemo(() => {
    return [...localLeads, ...INITIAL_DEMO_LEADS];
  }, [localLeads]);

  const totalClicks = DEMO_AGENT.initialClicks + extraClicks;
  const totalLeads = combinedLeads.length;
  const totalEstimatedCommission = useMemo(
    () =>
      combinedLeads.reduce(
        (sum, item) => sum + (item.estimatedCommissionIdr || 0),
        0
      ),
    [combinedLeads]
  );

  const personalReferralLink = `${originUrl}/?ref=${DEMO_AGENT.code}`;

  function handleDemoLogin() {
    setDemoAgentLoggedIn(true);
    setIsLoggedIn(true);
    syncFromStorage();
  }

  function handleLogout() {
    setDemoAgentLoggedIn(false);
    setIsLoggedIn(false);
  }

  function handleResetDemoData() {
    resetAllDemoStorage();
    syncFromStorage();
  }

  async function handleCopyReferralLink() {
    try {
      await navigator.clipboard.writeText(personalReferralLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // noop
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/75">
      {/* Top Demo Strip */}
      <div className="bg-slate-950 text-amber-300/95 border-b border-amber-500/20 px-3 py-1.5 text-center text-[11px] sm:text-xs font-medium tracking-wide">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-1.5">
          <ShieldCheck
            className="h-3.5 w-3.5 shrink-0 text-amber-400"
            aria-hidden="true"
          />
          <span>{COMPANY_INFO.demoBannerText}</span>
        </div>
      </div>

      {/* Header Portal Agen Glassmorphism */}
      <header className="sticky top-0 z-30 border-b border-slate-200/75 bg-white/85 backdrop-blur-xl shadow-[0_6px_25px_rgba(15,23,42,0.04)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <BrandLogo variant="light" href="/" />
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-11 shrink-0 whitespace-nowrap items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Halaman Utama</span>
            </Link>
            {isLoggedIn && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-11 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-red-200/80 bg-red-50/80 px-4 text-sm font-bold text-red-800 transition-colors hover:bg-red-100 cursor-pointer"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-10 sm:px-6 sm:py-16">
        {!hydrated ? (
          <div className="flex flex-1 items-center justify-center py-20">
            <p className="text-base font-semibold text-emerald-900">
              Memuat Portal Mitra Syiar...
            </p>
          </div>
        ) : !isLoggedIn ? (
          /* Layar Login Agen Sederhana (Mode Demo) */
          <FadeInSection className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center py-4">
            <div className="overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_55px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/80">
              <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950 px-7 py-9 text-white sm:px-9">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3.5 py-1 text-xs font-extrabold text-slate-950">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Simulasi Kemitraan Digital
                </span>
                <h1 className="mt-4 font-serif text-2xl font-bold leading-snug sm:text-3xl">
                  Portal Mitra Syiar PT Mahabbul Karim — Login OTP WhatsApp
                  (Mode Demo)
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-emerald-100/90">
                  Pada versi live, agen/mitra syiar login cukup dengan nomor
                  WhatsApp terdaftar dan kode OTP otomatis. Untuk presentasi,
                  masuk langsung menggunakan akun demo di bawah ini.
                </p>
              </div>

              <div className="p-7 sm:p-9 space-y-6">
                <div className="rounded-2xl bg-emerald-50/75 p-5 ring-1 ring-emerald-200/70">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Pratinjau Akun Demo Siap Pakai
                  </p>
                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-lg font-extrabold text-slate-900">
                        {DEMO_AGENT.name}
                      </p>
                      <p className="text-sm text-slate-600">{DEMO_AGENT.area}</p>
                    </div>
                    <span className="rounded-full bg-slate-900 px-3.5 py-1.5 font-mono text-xs font-extrabold text-amber-400">
                      {DEMO_AGENT.code}
                    </span>
                  </div>
                </div>

                <MotionButton
                  type="button"
                  onClick={handleDemoLogin}
                  className="flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full bg-amber-500 px-6 py-3.5 text-base font-extrabold text-slate-950 shadow-[0_12px_28px_rgba(245,158,11,0.25)] transition-colors hover:bg-amber-400 cursor-pointer"
                >
                  <BadgeCheck className="h-5 w-5" aria-hidden="true" />
                  <span>Masuk sebagai Agen Demo (Ust. Ahmad)</span>
                </MotionButton>

                <p className="text-center text-xs text-slate-500">
                  Mode Demo berjalan 100% lokal di browser (tanpa pengiriman OTP
                  berbayar atau database eksternal).
                </p>
              </div>
            </div>
          </FadeInSection>
        ) : (
          /* Dashboard Agen Demo */
          <div className="space-y-9">
            {/* Banner Sambutan Agen */}
            <FadeInSection className="rounded-[2rem] bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950 p-7 text-white shadow-[0_16px_45px_rgba(2,28,22,0.18)] sm:p-9">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-amber-400/35 px-3.5 py-1 text-xs font-bold text-amber-300">
                    <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                    {DEMO_AGENT.roleTitle}
                  </span>
                  <h1 className="mt-3 font-serif text-2xl font-bold sm:text-3xl">
                    Assalamu&apos;alaikum, {DEMO_AGENT.name}
                  </h1>
                  <p className="mt-1.5 text-sm text-emerald-100/90">
                    Wilayah Syiar: {DEMO_AGENT.area} &bull; Kode Mitra:{" "}
                    <strong className="font-mono text-amber-300">
                      {DEMO_AGENT.code}
                    </strong>
                  </p>
                </div>

                {localLeads.length > 0 || extraClicks > 0 ? (
                  <MotionButton
                    type="button"
                    onClick={handleResetDemoData}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 text-sm font-bold text-white transition-colors hover:bg-white/20 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Reset Data Uji Coba</span>
                  </MotionButton>
                ) : null}
              </div>
            </FadeInSection>

            {/* 3 Kartu Statistik */}
            <section aria-label="Statistik Kinerja Mitra">
              <StaggerContainer
                immediate
                className="grid grid-cols-1 gap-5 sm:grid-cols-3"
              >
                <StaggerItem>
                  <motion.div
                    whileHover={prefersReduced ? undefined : { y: -3 }}
                    className="rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/80"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-slate-500">
                        Jumlah Klik Link
                      </p>
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
                        <MousePointerClick
                          className="h-5 w-5"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                    <p className="mt-4 text-3xl font-extrabold text-slate-900">
                      {totalClicks}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500">
                      {extraClicks > 0
                        ? `Termasuk +${extraClicks} klik uji coba dari sesi demo ini`
                        : "Bertambah otomatis saat link referral dibuka"}
                    </p>
                  </motion.div>
                </StaggerItem>

                <StaggerItem>
                  <motion.div
                    whileHover={prefersReduced ? undefined : { y: -3 }}
                    className="rounded-3xl bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/80"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-slate-500">
                        Total Calon Jamaah
                      </p>
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                        <Users className="h-5 w-5" aria-hidden="true" />
                      </div>
                    </div>
                    <p className="mt-4 text-3xl font-extrabold text-slate-900">
                      {totalLeads}{" "}
                      <span className="text-base font-semibold text-slate-400">
                        orang
                      </span>
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500">
                      {localLeads.length > 0
                        ? `${INITIAL_DEMO_LEADS.length} data contoh + ${localLeads.length} pendaftar baru`
                        : `${INITIAL_DEMO_LEADS.length} data contoh + pendaftar baru dari form`}
                    </p>
                  </motion.div>
                </StaggerItem>

                <StaggerItem>
                  <motion.div
                    whileHover={prefersReduced ? undefined : { y: -3 }}
                    className="rounded-3xl bg-emerald-50/80 p-6 shadow-[0_10px_30px_rgba(6,78,59,0.06)] ring-1 ring-emerald-900/15"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-emerald-900">
                        Estimasi Ujrah (Komisi)
                      </p>
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-900 text-amber-400">
                        <Wallet className="h-5 w-5" aria-hidden="true" />
                      </div>
                    </div>
                    <p className="mt-4 text-2xl sm:text-3xl font-extrabold text-emerald-950">
                      {formatRupiah(totalEstimatedCommission)}
                    </p>
                    <p className="mt-1.5 text-xs text-emerald-800/90">
                      Simulasi akumulasi ujrah bila seluruh prospek berangkat
                    </p>
                  </motion.div>
                </StaggerItem>
              </StaggerContainer>
            </section>

            {/* Kotak Link Referral Pribadi */}
            <FadeInSection className="rounded-[2rem] bg-white p-6 sm:p-8 shadow-[0_12px_35px_rgba(15,23,42,0.04)] ring-1 ring-amber-400/50">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1.5">
                  <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-amber-600">
                    <Link2 className="h-4 w-4" aria-hidden="true" />
                    Link Referral Pribadi
                  </p>
                  <h2 className="text-lg font-bold text-slate-900">
                    Bagikan ke WhatsApp Keluarga, Majelis Taklim, atau Status WA
                  </h2>
                  <p className="text-sm text-slate-600">
                    Setiap calon jamaah yang membuka tautan ini otomatis
                    tercatat sebagai rekomendasi{" "}
                    <strong>{DEMO_AGENT.name}</strong> selama 30 hari.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
                  <MotionButton
                    type="button"
                    onClick={handleCopyReferralLink}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-900 px-6 text-sm font-extrabold text-white transition-colors hover:bg-emerald-800 cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check
                          className="h-4 w-4 text-amber-400"
                          aria-hidden="true"
                        />
                        <span>Link Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy
                          className="h-4 w-4 text-amber-400"
                          aria-hidden="true"
                        />
                        <span>Salin Link</span>
                      </>
                    )}
                  </MotionButton>

                  <Link
                    href={`/?ref=${DEMO_AGENT.code}`}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-amber-500 px-6 text-sm font-extrabold text-slate-950 transition-colors hover:bg-amber-400"
                  >
                    <span>Uji Buka Link</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="mt-5 rounded-2xl bg-slate-50 px-5 py-3.5 ring-1 ring-slate-200/80">
                <code className="block font-mono text-sm sm:text-base font-bold text-slate-900">
                  {personalReferralLink}
                </code>
              </div>
            </FadeInSection>

            {/* Tabel Daftar Calon Jamaah */}
            <FadeInSection className="rounded-[2rem] bg-white p-6 shadow-[0_12px_35px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/80 sm:p-8">
              <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2
                    id="agent-leads-table-title"
                    className="font-serif text-2xl font-bold text-slate-900"
                  >
                    Daftar Calon Jamaah Masuk
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Menggabungkan data contoh mitra dan pendaftar baru dari
                    formulir halaman utama melalui penyimpanan lokal browser.
                  </p>
                </div>
                <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-900 ring-1 ring-emerald-200/70">
                  Total {combinedLeads.length} Data Tercatat
                </span>
              </div>

              <div
                tabIndex={0}
                role="region"
                aria-labelledby="agent-leads-table-title"
                className="mk-table-wrapper rounded-2xl ring-1 ring-slate-200/70"
              >
                <table className="mk-responsive-table text-left text-sm">
                  <caption className="sr-only">
                    Daftar calon jamaah rekomendasi agen PT Mahabbul Karim
                  </caption>
                  <thead className="bg-slate-950 text-xs font-bold uppercase tracking-wider text-amber-300">
                    <tr>
                      <th scope="col" className="px-5 py-4">
                        Nama Jamaah &amp; Kode
                      </th>
                      <th scope="col" className="px-5 py-4">
                        WhatsApp &amp; Asal
                      </th>
                      <th scope="col" className="px-5 py-4">
                        Pilihan Paket
                      </th>
                      <th scope="col" className="px-5 py-4">
                        Kode Mitra
                      </th>
                      <th scope="col" className="px-5 py-4">
                        Estimasi Ujrah
                      </th>
                      <th scope="col" className="px-5 py-4">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {combinedLeads.map((lead) => (
                      <tr
                        key={lead.id}
                        className={
                          lead.isFromLocalDemo
                            ? "bg-amber-50/45"
                            : "hover:bg-slate-50/70"
                        }
                      >
                        <th scope="row" className="px-5 py-4 font-normal">
                          <div className="flex flex-col">
                            <span className="text-base font-bold text-slate-900">
                              {lead.fullName}
                            </span>
                            <span className="mt-0.5 font-mono text-xs font-bold text-emerald-800">
                              {lead.bookingCode}
                            </span>
                            <span className="mt-0.5 text-xs text-slate-400">
                              {formatShortDate(lead.createdAt)}
                            </span>
                          </div>
                        </th>

                        <td data-label="WhatsApp & Asal" className="px-5 py-4">
                          <div className="flex flex-col sm:items-start">
                            <span className="font-semibold text-slate-900">
                              {lead.whatsapp}
                            </span>
                            <span className="text-xs text-slate-500">
                              {lead.origin}
                            </span>
                          </div>
                        </td>

                        <td data-label="Pilihan Paket" className="px-5 py-4">
                          <span className="font-semibold text-slate-800">
                            {lead.packageName}
                          </span>
                        </td>

                        <td data-label="Kode Mitra" className="px-5 py-4">
                          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 font-mono text-xs font-bold text-slate-800">
                            {lead.referralCode}
                          </span>
                        </td>

                        <td data-label="Estimasi Ujrah" className="px-5 py-4">
                          <span className="font-bold text-emerald-900">
                            {formatRupiah(lead.estimatedCommissionIdr)}
                          </span>
                        </td>

                        <td data-label="Status" className="px-5 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold ${
                              lead.isFromLocalDemo
                                ? "bg-amber-500 text-slate-950"
                                : lead.status === "Terdaftar"
                                ? "bg-emerald-100 text-emerald-900"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {lead.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </FadeInSection>
          </div>
        )}
      </main>
    </div>
  );
}
