"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Check,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  LogOut,
  MousePointerClick,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { COMPANY_INFO, formatRupiah } from "@/lib/mockData";
import {
  clearAgentSession,
  getAgentSession,
  normalizeReferralCode,
  saveAgentSession,
} from "@/lib/storage";
import {
  DbAgen,
  DbJamaah,
  DbTransaksiReferral,
  extractOriginFromNote,
  normalizePhoneDigits,
  supabase,
} from "@/lib/supabase";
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

const JAMAAH_STATUS_STYLE: Record<string, string> = {
  Baru: "bg-amber-100 text-amber-900",
  "Follow Up": "bg-sky-100 text-sky-900",
  DP: "bg-emerald-100 text-emerald-900",
  Lunas: "bg-emerald-900 text-amber-300",
  Batal: "bg-red-100 text-red-800",
};

export function AgentPortalClient() {
  const prefersReduced = useReducedMotion();
  const [hydrated, setHydrated] = useState(false);
  const [originUrl, setOriginUrl] = useState(
    "https://safar-mulia-nusantara.vercel.app"
  );

  // Login form state
  const [kodeInput, setKodeInput] = useState("");
  const [waInput, setWaInput] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Authenticated agent state from Supabase
  const [agent, setAgent] = useState<DbAgen | null>(null);
  const [leads, setLeads] = useState<DbJamaah[]>([]);
  const [transactions, setTransactions] = useState<DbTransaksiReferral[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const loadAgentDashboardData = useCallback(async (agenId: string, kodeAgen: string) => {
    setRefreshing(true);
    try {
      const [agenRes, jamaahRes, trxRes] = await Promise.all([
        supabase.from("agen").select("*").eq("id", agenId).maybeSingle(),
        supabase
          .from("jamaah")
          .select("*")
          .or(`agen_id.eq.${agenId},kode_agen.ilike.${kodeAgen}`)
          .order("created_at", { ascending: false }),
        supabase
          .from("transaksi_referral")
          .select("*")
          .eq("agen_id", agenId)
          .order("created_at", { ascending: false }),
      ]);

      if (agenRes.data) {
        setAgent(agenRes.data as DbAgen);
      }
      if (jamaahRes.data) {
        setLeads(jamaahRes.data as DbJamaah[]);
      }
      if (trxRes.data) {
        setTransactions(trxRes.data as DbTransaksiReferral[]);
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setOriginUrl(window.location.origin);
    const existing = getAgentSession();
    if (existing) {
      loadAgentDashboardData(existing.id, existing.kode_agen).finally(() =>
        setHydrated(true)
      );
    } else {
      setHydrated(true);
    }
  }, [loadAgentDashboardData]);

  async function handleLoginSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoginError(null);

    const normalizedCode = normalizeReferralCode(kodeInput);
    const normalizedWa = normalizePhoneDigits(waInput);

    if (!normalizedCode || normalizedWa.length < 8) {
      setLoginError(
        "Mohon masukkan Kode Agen dan Nomor WhatsApp yang terdaftar."
      );
      return;
    }

    setLoginLoading(true);
    try {
      const { data, error } = await supabase
        .from("agen")
        .select("*")
        .ilike("kode_agen", normalizedCode)
        .maybeSingle();

      if (error) {
        throw new Error(error.message);
      }

      if (!data) {
        setLoginError(
          `Kode Agen "${normalizedCode}" tidak ditemukan di database mitra.`
        );
        return;
      }

      const foundAgent = data as DbAgen;
      if (normalizePhoneDigits(foundAgent.no_wa) !== normalizedWa) {
        setLoginError(
          "Nomor WhatsApp tidak sesuai dengan data agen yang terdaftar."
        );
        return;
      }

      if (foundAgent.status.toLowerCase() !== "aktif") {
        setLoginError(
          "Akun mitra ini sedang nonaktif. Silakan hubungi Admin PT Safar Mulia Nusantara."
        );
        return;
      }

      saveAgentSession({
        id: foundAgent.id,
        kode_agen: foundAgent.kode_agen,
        nama_lengkap: foundAgent.nama_lengkap,
        no_wa: foundAgent.no_wa,
      });

      setAgent(foundAgent);
      await loadAgentDashboardData(foundAgent.id, foundAgent.kode_agen);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal terhubung ke server.";
      setLoginError(`Verifikasi gagal: ${msg}`);
    } finally {
      setLoginLoading(false);
    }
  }

  function handleFillDemoAgent() {
    setKodeInput("UST-AHMAD");
    setWaInput("085200001111");
    setLoginError(null);
  }

  function handleLogout() {
    clearAgentSession();
    setAgent(null);
    setLeads([]);
    setTransactions([]);
    setKodeInput("");
    setWaInput("");
  }

  const trxByJamaahId = useMemo(() => {
    const map = new Map<string, DbTransaksiReferral>();
    for (const trx of transactions) {
      map.set(trx.jamaah_id, trx);
    }
    return map;
  }, [transactions]);

  const ujrahStats = useMemo(() => {
    let cair = 0;
    let pending = 0;
    for (const trx of transactions) {
      if (trx.status_cair === "Cair") {
        cair += Number(trx.nominal_ujrah) || 0;
      } else {
        pending += Number(trx.nominal_ujrah) || 0;
      }
    }
    return {
      cair,
      pending,
      totalRecorded: cair + pending,
      estimatedPipeline: leads.filter((l) => l.status !== "Batal").length * 1000000,
    };
  }, [transactions, leads]);

  const personalReferralLink = agent
    ? `${originUrl}/?ref=${agent.kode_agen}`
    : "";

  async function handleCopyReferralLink() {
    if (!personalReferralLink) return;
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
      {/* Top Strip */}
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
            {agent && (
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
            <p className="inline-flex items-center gap-2 text-base font-semibold text-emerald-900">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              Memuat Portal Mitra Syiar...
            </p>
          </div>
        ) : !agent ? (
          /* Layar Login Agen Terhubung Supabase */
          <FadeInSection className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center py-4">
            <div className="overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_55px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/80">
              <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950 px-7 py-9 text-white sm:px-9">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3.5 py-1 text-xs font-extrabold text-slate-950">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Kemitraan Digital Terhubung Database
                </span>
                <h1 className="mt-4 font-serif text-2xl font-bold leading-snug sm:text-3xl">
                  Portal Mitra Syiar PT Safar Mulia Nusantara
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-emerald-100/90">
                  Masuk menggunakan <strong>Kode Agen</strong> dan{" "}
                  <strong>Nomor WhatsApp</strong> terdaftar untuk memantau klik
                  link referral, data calon jamaah, serta status pencairan ujrah
                  secara real-time.
                </p>
              </div>

              <div className="p-7 sm:p-9 space-y-6">
                <form onSubmit={handleLoginSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="agent-code"
                      className="block text-sm font-bold text-slate-900"
                    >
                      Kode Agen
                    </label>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Contoh: UST-AHMAD atau MITRA-NUR
                    </p>
                    <input
                      id="agent-code"
                      type="text"
                      required
                      autoComplete="username"
                      placeholder="Masukkan Kode Agen"
                      value={kodeInput}
                      onChange={(e) => setKodeInput(e.target.value.toUpperCase())}
                      className="mt-2 block min-h-13 w-full rounded-2xl border border-slate-300 bg-slate-50/40 px-4 font-mono text-base font-bold uppercase text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:text-slate-400 focus:border-emerald-800 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="agent-wa"
                      className="block text-sm font-bold text-slate-900"
                    >
                      Nomor WhatsApp Terdaftar
                    </label>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Gunakan nomor WhatsApp yang didaftarkan oleh Admin SM.
                    </p>
                    <input
                      id="agent-wa"
                      type="tel"
                      inputMode="tel"
                      required
                      autoComplete="tel"
                      placeholder="Contoh: 085200001111"
                      value={waInput}
                      onChange={(e) => setWaInput(e.target.value)}
                      className="mt-2 block min-h-13 w-full rounded-2xl border border-slate-300 bg-slate-50/40 px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-800 focus:bg-white focus:outline-none"
                    />
                  </div>

                  {loginError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-800 ring-1 ring-red-200"
                    >
                      <AlertCircle
                        className="mt-0.5 h-5 w-5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{loginError}</span>
                    </div>
                  )}

                  <MotionButton
                    type="submit"
                    disabled={loginLoading}
                    className="flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full bg-emerald-900 px-6 py-3.5 text-base font-extrabold text-white shadow-[0_12px_28px_rgba(6,78,59,0.2)] transition-colors hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
                  >
                    {loginLoading ? (
                      <>
                        <Loader2
                          className="h-5 w-5 animate-spin text-amber-400"
                          aria-hidden="true"
                        />
                        <span>Memverifikasi Akun Mitra...</span>
                      </>
                    ) : (
                      <>
                        <BadgeCheck
                          className="h-5 w-5 text-amber-400"
                          aria-hidden="true"
                        />
                        <span>Masuk ke Portal Mitra</span>
                      </>
                    )}
                  </MotionButton>
                </form>

                {/* Tombol Bantu Kecil untuk Presentasi */}
                <div className="border-t border-slate-100 pt-5 text-center">
                  <button
                    type="button"
                    onClick={handleFillDemoAgent}
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-amber-50 px-4 py-1.5 text-xs font-bold text-amber-900 ring-1 ring-amber-300/80 transition-colors hover:bg-amber-100 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                    <span>Isi Data Demo: UST-AHMAD</span>
                  </button>
                </div>
              </div>
            </div>
          </FadeInSection>
        ) : (
          /* Dashboard Agen Asli dari Supabase */
          <div className="space-y-9">
            {/* Banner Sambutan Agen */}
            <FadeInSection className="rounded-[2rem] bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950 p-7 text-white shadow-[0_16px_45px_rgba(2,28,22,0.18)] sm:p-9">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-amber-400/35 px-3.5 py-1 text-xs font-bold text-amber-300">
                    <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                    Mitra Syiar {agent.status}
                  </span>
                  <h1 className="mt-3 font-serif text-2xl font-bold sm:text-3xl">
                    Assalamu&apos;alaikum, {agent.nama_lengkap}
                  </h1>
                  <p className="mt-1.5 text-sm text-emerald-100/90">
                    Wilayah: {agent.kecamatan || "Kabupaten Bone"} &bull; Kode
                    Mitra:{" "}
                    <strong className="font-mono text-amber-300">
                      {agent.kode_agen}
                    </strong>{" "}
                    &bull; WA: {agent.no_wa}
                  </p>
                </div>

                <MotionButton
                  type="button"
                  onClick={() =>
                    loadAgentDashboardData(agent.id, agent.kode_agen)
                  }
                  disabled={refreshing}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 text-sm font-bold text-white transition-colors hover:bg-white/20 disabled:opacity-60 cursor-pointer"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  <span>Segarkan Data</span>
                </MotionButton>
              </div>
            </FadeInSection>

            {/* 3 Kartu Statistik Asli dari Supabase */}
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
                      {agent.jumlah_klik}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500">
                      Tercatat otomatis di database (1 klik unik per sesi)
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
                      {leads.length}{" "}
                      <span className="text-base font-semibold text-slate-400">
                        orang
                      </span>
                    </p>
                    <p className="mt-1.5 text-xs text-slate-500">
                      {
                        leads.filter(
                          (l) => l.status === "DP" || l.status === "Lunas"
                        ).length
                      }{" "}
                      jamaah sudah DP/Lunas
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
                        Ujrah Tercatat &amp; Cair
                      </p>
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-900 text-amber-400">
                        <Wallet className="h-5 w-5" aria-hidden="true" />
                      </div>
                    </div>
                    <p className="mt-4 text-2xl sm:text-3xl font-extrabold text-emerald-950">
                      {formatRupiah(
                        ujrahStats.totalRecorded > 0
                          ? ujrahStats.totalRecorded
                          : ujrahStats.estimatedPipeline
                      )}
                    </p>
                    <p className="mt-1.5 text-xs text-emerald-800/90">
                      Cair: <strong>{formatRupiah(ujrahStats.cair)}</strong>{" "}
                      &bull; Pending:{" "}
                      <strong>{formatRupiah(ujrahStats.pending)}</strong>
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
                    Calon jamaah yang membuka tautan ini akan otomatis tercatat
                    sebagai rekomendasi{" "}
                    <strong>{agent.nama_lengkap}</strong> selama 30 hari.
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
                    href={`/?ref=${agent.kode_agen}`}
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

            {/* Tabel Daftar Calon Jamaah dari Supabase */}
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
                    Menampilkan seluruh pendaftar yang masuk melalui link
                    referral Anda beserta status pencairan ujrah.
                  </p>
                </div>
                <span className="inline-flex w-fit items-center rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-900 ring-1 ring-emerald-200/70">
                  {leads.length} Jamaah Tercatat
                </span>
              </div>

              {leads.length === 0 ? (
                <div className="rounded-2xl bg-slate-50 p-8 text-center ring-1 ring-slate-200/70">
                  <p className="text-base font-bold text-slate-800">
                    Belum ada calon jamaah masuk dari link Anda
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Klik <strong>&ldquo;Uji Buka Link&rdquo;</strong> di atas
                    lalu isi Formulir Pra-WhatsApp di halaman utama untuk
                    melihat data langsung tampil di sini.
                  </p>
                </div>
              ) : (
                <div
                  tabIndex={0}
                  role="region"
                  aria-labelledby="agent-leads-table-title"
                  className="sm-table-wrapper rounded-2xl ring-1 ring-slate-200/70"
                >
                  <table className="sm-responsive-table text-left text-sm">
                    <caption className="sr-only">
                      Daftar calon jamaah rekomendasi agen PT Safar Mulia
                      Nusantara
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
                          Status Jamaah
                        </th>
                        <th scope="col" className="px-5 py-4">
                          Ujrah &amp; Pencairan
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {leads.map((lead) => {
                        const trx = trxByJamaahId.get(lead.id);
                        return (
                          <tr key={lead.id} className="hover:bg-slate-50/70">
                            <th scope="row" className="px-5 py-4 font-normal">
                              <div className="flex flex-col">
                                <span className="text-base font-bold text-slate-900">
                                  {lead.nama_lengkap}
                                </span>
                                <span className="mt-0.5 font-mono text-xs font-bold text-emerald-800">
                                  {lead.kode_booking}
                                </span>
                                <span className="mt-0.5 text-xs text-slate-400">
                                  {formatShortDate(lead.created_at)}
                                </span>
                              </div>
                            </th>

                            <td
                              data-label="WhatsApp & Asal"
                              className="px-5 py-4"
                            >
                              <div className="flex flex-col sm:items-start">
                                <span className="font-semibold text-slate-900">
                                  {lead.no_wa}
                                </span>
                                <span className="text-xs text-slate-500">
                                  {lead.asal_wilayah ||
                                    extractOriginFromNote(lead.catatan)}
                                </span>
                              </div>
                            </td>

                            <td data-label="Pilihan Paket" className="px-5 py-4">
                              <span className="font-semibold text-slate-800">
                                {lead.nama_paket}
                              </span>
                            </td>

                            <td data-label="Status Jamaah" className="px-5 py-4">
                              <span
                                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold ${
                                  JAMAAH_STATUS_STYLE[lead.status] ??
                                  "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {lead.status}
                              </span>
                            </td>

                            <td
                              data-label="Ujrah & Pencairan"
                              className="px-5 py-4"
                            >
                              {trx ? (
                                <div className="flex flex-col sm:items-start gap-1">
                                  <span className="font-bold text-emerald-900">
                                    {formatRupiah(Number(trx.nominal_ujrah))}
                                  </span>
                                  <span
                                    className={`inline-flex w-fit rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                                      trx.status_cair === "Cair"
                                        ? "bg-emerald-100 text-emerald-900"
                                        : "bg-amber-100 text-amber-900"
                                    }`}
                                  >
                                    {trx.status_cair}
                                    {trx.tanggal_cair
                                      ? ` (${new Intl.DateTimeFormat("id-ID", {
                                          day: "2-digit",
                                          month: "short",
                                        }).format(new Date(trx.tanggal_cair))})`
                                      : ""}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-xs text-slate-400">
                                  Menunggu status DP/Lunas
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </FadeInSection>
          </div>
        )}
      </main>
    </div>
  );
}
