"use client";

import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Edit3,
  Loader2,
  Lock,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { COMPANY_INFO, formatRupiah } from "@/lib/mockData";
import {
  DbAgen,
  DbJamaah,
  DbPaket,
  DbTransaksiReferral,
  extractOriginFromNote,
  JamaahStatus,
  supabase,
} from "@/lib/supabase";
import { BrandLogo } from "./BrandLogo";
import { MotionButton } from "./MotionPrimitives";

type AdminTab = "jamaah" | "paket" | "agen";

const JAMAAH_STATUS_OPTIONS: JamaahStatus[] = [
  "Baru",
  "Follow Up",
  "DP",
  "Lunas",
  "Batal",
];

const STATUS_BADGE_STYLE: Record<JamaahStatus, string> = {
  Baru: "bg-amber-100 text-amber-900",
  "Follow Up": "bg-sky-100 text-sky-900",
  DP: "bg-emerald-100 text-emerald-900",
  Lunas: "bg-emerald-900 text-amber-300",
  Batal: "bg-red-100 text-red-800",
};

function formatDateId(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function generateAgentCodeFromName(name: string): string {
  const cleaned = name
    .replace(/\b(ust\.?|ustadz|hj\.?|h\.?|ibu|bapak|pak|andi)\b/gi, "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const base = (cleaned.split("-")[0] || "MITRA").slice(0, 10);
  const rand = Math.floor(10 + Math.random() * 90);
  return `SM-${base}-${rand}`;
}

interface PackageFormState {
  id?: string;
  nama_paket: string;
  kategori: string;
  harga_tampil: string;
  harga_angka: string;
  jadwal_berangkat: string;
  maskapai: string;
  badge: string;
  fasilitasText: string;
  aktif: boolean;
}

const EMPTY_PACKAGE_FORM: PackageFormState = {
  nama_paket: "",
  kategori: "Umrah",
  harga_tampil: "",
  harga_angka: "",
  jadwal_berangkat: "",
  maskapai: "",
  badge: "Program Unggulan",
  fasilitasText: "",
  aktif: true,
};

export function AdminPortalClient() {
  // Supabase Auth session
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>("jamaah");
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [jamaahList, setJamaahList] = useState<DbJamaah[]>([]);
  const [paketList, setPaketList] = useState<DbPaket[]>([]);
  const [agenList, setAgenList] = useState<DbAgen[]>([]);
  const [transaksiList, setTransaksiList] = useState<DbTransaksiReferral[]>([]);

  // Filter Kelola Jamaah
  const [statusFilter, setStatusFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [updatingJamaahId, setUpdatingJamaahId] = useState<string | null>(null);

  // Edit nominal ujrah inline
  const [editingTrxId, setEditingTrxId] = useState<string | null>(null);
  const [editingNominal, setEditingNominal] = useState<string>("");

  // Form Kelola Paket
  const [showPaketForm, setShowPaketForm] = useState(false);
  const [paketForm, setPaketForm] =
    useState<PackageFormState>(EMPTY_PACKAGE_FORM);
  const [savingPaket, setSavingPaket] = useState(false);

  // Form Tambah Agen
  const [showAgenForm, setShowAgenForm] = useState(false);
  const [agenName, setAgenName] = useState("");
  const [agenWa, setAgenWa] = useState("");
  const [agenKecamatan, setAgenKecamatan] = useState("");
  const [agenCode, setAgenCode] = useState("");
  const [savingAgen, setSavingAgen] = useState(false);

  function showNotification(type: "success" | "error", text: string) {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  }

  const fetchAllAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [jmRes, pkRes, agRes, trRes] = await Promise.all([
        supabase
          .from("jamaah")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("paket")
          .select("*")
          .order("created_at", { ascending: true }),
        supabase
          .from("agen")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("transaksi_referral")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

      if (jmRes.error) throw jmRes.error;
      if (pkRes.error) throw pkRes.error;
      if (agRes.error) throw agRes.error;
      if (trRes.error) throw trRes.error;

      setJamaahList((jmRes.data ?? []) as DbJamaah[]);
      setPaketList((pkRes.data ?? []) as DbPaket[]);
      setAgenList((agRes.data ?? []) as DbAgen[]);
      setTransaksiList((trRes.data ?? []) as DbTransaksiReferral[]);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal memuat data dari database.";
      showNotification("error", `Gagal memuat data: ${msg}`);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setAuthReady(true);
      if (data.session) {
        fetchAllAdminData();
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        fetchAllAdminData();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchAllAdminData]);

  async function handleAdminLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setAuthError(
          error.message === "Invalid login credentials"
            ? "Email atau password tidak sesuai."
            : error.message
        );
      } else {
        setPassword("");
      }
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleAdminLogout() {
    await supabase.auth.signOut();
    setSession(null);
    setJamaahList([]);
    setPaketList([]);
    setAgenList([]);
    setTransaksiList([]);
  }

  // Maps & KPI calculations
  const trxByJamaahId = useMemo(() => {
    const map = new Map<string, DbTransaksiReferral>();
    for (const trx of transaksiList) {
      map.set(trx.jamaah_id, trx);
    }
    return map;
  }, [transaksiList]);

  const agenById = useMemo(() => {
    const map = new Map<string, DbAgen>();
    for (const a of agenList) {
      map.set(a.id, a);
    }
    return map;
  }, [agenList]);

  const jamaahById = useMemo(() => {
    const map = new Map<string, DbJamaah>();
    for (const j of jamaahList) {
      map.set(j.id, j);
    }
    return map;
  }, [jamaahList]);

  const kpis = useMemo(() => {
    const totalProspek = jamaahList.length;
    const totalDpLunas = jamaahList.filter(
      (j) => j.status === "DP" || j.status === "Lunas"
    ).length;
    const totalAgenAktif = agenList.filter(
      (a) => a.status.toLowerCase() === "aktif"
    ).length;

    let ujrahPending = 0;
    let ujrahCair = 0;
    for (const t of transaksiList) {
      if (t.status_cair === "Cair") {
        ujrahCair += Number(t.nominal_ujrah) || 0;
      } else {
        ujrahPending += Number(t.nominal_ujrah) || 0;
      }
    }

    return {
      totalProspek,
      totalDpLunas,
      totalAgenAktif,
      ujrahPending,
      ujrahCair,
    };
  }, [jamaahList, agenList, transaksiList]);

  const filteredJamaah = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jamaahList.filter((j) => {
      if (statusFilter !== "Semua" && j.status !== statusFilter) return false;
      if (!q) return true;
      return (
        j.nama_lengkap.toLowerCase().includes(q) ||
        j.kode_booking.toLowerCase().includes(q) ||
        j.no_wa.toLowerCase().includes(q) ||
        (j.kode_agen ?? "").toLowerCase().includes(q) ||
        j.nama_paket.toLowerCase().includes(q)
      );
    });
  }, [jamaahList, statusFilter, searchQuery]);

  // --- CRUD JAMAAH & AUTO UJRAH ---
  async function handleUpdateJamaahStatus(
    jamaah: DbJamaah,
    newStatus: JamaahStatus
  ) {
    setUpdatingJamaahId(jamaah.id);
    try {
      const { error } = await supabase
        .from("jamaah")
        .update({ status: newStatus })
        .eq("id", jamaah.id);

      if (error) throw error;

      // Jika status diubah menjadi DP atau Lunas dan jamaah memiliki agen_id,
      // otomatis buat catatan ujrah default Rp 1.000.000 di transaksi_referral jika belum ada.
      let autoCreatedUjrah = false;
      if (
        (newStatus === "DP" || newStatus === "Lunas") &&
        jamaah.agen_id &&
        !trxByJamaahId.has(jamaah.id)
      ) {
        const { data: existingTrx } = await supabase
          .from("transaksi_referral")
          .select("id")
          .eq("jamaah_id", jamaah.id)
          .maybeSingle();

        if (!existingTrx) {
          const { error: trxErr } = await supabase
            .from("transaksi_referral")
            .insert({
              agen_id: jamaah.agen_id,
              jamaah_id: jamaah.id,
              nominal_ujrah: 1000000,
              status_cair: "Pending",
            });
          if (trxErr) throw trxErr;
          autoCreatedUjrah = true;
        }
      }

      await fetchAllAdminData();
      showNotification(
        "success",
        autoCreatedUjrah
          ? `Status ${jamaah.nama_lengkap} diubah ke ${newStatus} & ujrah Rp 1.000.000 otomatis dicatat.`
          : `Status ${jamaah.nama_lengkap} berhasil diubah menjadi ${newStatus}.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal memperbarui status.";
      showNotification("error", msg);
    } finally {
      setUpdatingJamaahId(null);
    }
  }

  async function handleSaveNominalUjrah(trxId: string) {
    const parsed = Number(editingNominal.replace(/\D/g, ""));
    if (!parsed || parsed < 0) {
      showNotification("error", "Masukkan nominal ujrah yang valid.");
      return;
    }

    try {
      const { error } = await supabase
        .from("transaksi_referral")
        .update({ nominal_ujrah: parsed })
        .eq("id", trxId);
      if (error) throw error;

      setEditingTrxId(null);
      setEditingNominal("");
      await fetchAllAdminData();
      showNotification(
        "success",
        `Nominal ujrah diperbarui menjadi ${formatRupiah(parsed)}.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal memperbarui ujrah.";
      showNotification("error", msg);
    }
  }

  // --- CRUD PAKET ---
  function openCreatePaketForm() {
    setPaketForm(EMPTY_PACKAGE_FORM);
    setShowPaketForm(true);
  }

  function openEditPaketForm(pkg: DbPaket) {
    setPaketForm({
      id: pkg.id,
      nama_paket: pkg.nama_paket,
      kategori: pkg.kategori,
      harga_tampil: pkg.harga_tampil,
      harga_angka: String(pkg.harga_angka || ""),
      jadwal_berangkat: pkg.jadwal_berangkat,
      maskapai: pkg.maskapai,
      badge: pkg.badge ?? "",
      fasilitasText: Array.isArray(pkg.fasilitas)
        ? pkg.fasilitas.join("\n")
        : "",
      aktif: pkg.aktif,
    });
    setShowPaketForm(true);
  }

  async function handleSavePaket(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingPaket(true);

    try {
      const fasilitasArray = paketForm.fasilitasText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        nama_paket: paketForm.nama_paket.trim(),
        kategori: paketForm.kategori.trim() || "Umrah",
        harga_tampil: paketForm.harga_tampil.trim(),
        harga_angka: Number(paketForm.harga_angka.replace(/\D/g, "")) || 0,
        jadwal_berangkat: paketForm.jadwal_berangkat.trim(),
        maskapai: paketForm.maskapai.trim(),
        badge: paketForm.badge.trim() || null,
        fasilitas: fasilitasArray,
        aktif: paketForm.aktif,
      };

      if (paketForm.id) {
        const { error } = await supabase
          .from("paket")
          .update(payload)
          .eq("id", paketForm.id);
        if (error) throw error;
        showNotification("success", `Paket "${payload.nama_paket}" diperbarui.`);
      } else {
        const { error } = await supabase.from("paket").insert(payload);
        if (error) throw error;
        showNotification("success", `Paket "${payload.nama_paket}" ditambahkan.`);
      }

      setShowPaketForm(false);
      setPaketForm(EMPTY_PACKAGE_FORM);
      await fetchAllAdminData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan paket.";
      showNotification("error", msg);
    } finally {
      setSavingPaket(false);
    }
  }

  async function handleTogglePaketAktif(pkg: DbPaket) {
    try {
      const { error } = await supabase
        .from("paket")
        .update({ aktif: !pkg.aktif })
        .eq("id", pkg.id);
      if (error) throw error;
      await fetchAllAdminData();
      showNotification(
        "success",
        `Paket "${pkg.nama_paket}" kini ${!pkg.aktif ? "Aktif" : "Nonaktif"}.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal mengubah status paket.";
      showNotification("error", msg);
    }
  }

  async function handleDeletePaket(pkg: DbPaket) {
    const confirmed = window.confirm(
      `Hapus paket "${pkg.nama_paket}" secara permanen dari database?`
    );
    if (!confirmed) return;

    try {
      const { error } = await supabase.from("paket").delete().eq("id", pkg.id);
      if (error) throw error;
      await fetchAllAdminData();
      showNotification("success", `Paket "${pkg.nama_paket}" telah dihapus.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menghapus paket.";
      showNotification("error", msg);
    }
  }

  // --- CRUD AGEN & PENCAIRAN UJRAH ---
  function handleAgenNameChange(val: string) {
    setAgenName(val);
    if (!agenCode || agenCode.startsWith("SM-")) {
      setAgenCode(val.trim() ? generateAgentCodeFromName(val) : "");
    }
  }

  async function handleCreateAgen(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingAgen(true);
    try {
      const finalCode = (
        agenCode.trim() || generateAgentCodeFromName(agenName)
      )
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, "");

      const { error } = await supabase.from("agen").insert({
        nama_lengkap: agenName.trim(),
        kode_agen: finalCode,
        no_wa: agenWa.trim(),
        kecamatan: agenKecamatan.trim() || "Kabupaten Bone",
        jumlah_klik: 0,
        status: "Aktif",
      });
      if (error) throw error;

      setShowAgenForm(false);
      setAgenName("");
      setAgenWa("");
      setAgenKecamatan("");
      setAgenCode("");
      await fetchAllAdminData();
      showNotification(
        "success",
        `Mitra agen baru ditambahkan dengan kode ${finalCode}.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menambahkan agen.";
      showNotification("error", msg);
    } finally {
      setSavingAgen(false);
    }
  }

  async function handleToggleAgenStatus(agen: DbAgen) {
    const nextStatus = agen.status === "Aktif" ? "Nonaktif" : "Aktif";
    try {
      const { error } = await supabase
        .from("agen")
        .update({ status: nextStatus })
        .eq("id", agen.id);
      if (error) throw error;
      await fetchAllAdminData();
      showNotification(
        "success",
        `Status agen ${agen.nama_lengkap} diubah menjadi ${nextStatus}.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal mengubah status agen.";
      showNotification("error", msg);
    }
  }

  async function handleMarkUjrahCair(trx: DbTransaksiReferral) {
    try {
      const { error } = await supabase
        .from("transaksi_referral")
        .update({
          status_cair: "Cair",
          tanggal_cair: new Date().toISOString(),
        })
        .eq("id", trx.id);
      if (error) throw error;
      await fetchAllAdminData();
      showNotification("success", "Status ujrah berhasil diubah menjadi Cair.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal mencairkan ujrah.";
      showNotification("error", msg);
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
          <span>
            Dashboard Admin Internal — {COMPANY_INFO.legalName} (
            {COMPANY_INFO.brandName})
          </span>
        </div>
      </div>

      {/* Header Admin */}
      <header className="sticky top-0 z-30 border-b border-slate-200/75 bg-white/90 backdrop-blur-xl shadow-[0_6px_25px_rgba(15,23,42,0.04)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <BrandLogo variant="light" href="/" />
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-11 shrink-0 whitespace-nowrap items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Website Utama</span>
              <span className="sm:hidden">Beranda</span>
            </Link>
            {session && (
              <button
                type="button"
                onClick={handleAdminLogout}
                className="inline-flex min-h-11 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 text-sm font-bold text-red-800 transition-colors hover:bg-red-100 cursor-pointer"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Logout</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
        {!authReady ? (
          <div className="flex flex-1 items-center justify-center py-20">
            <p className="inline-flex items-center gap-2 text-base font-semibold text-emerald-900">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              Memeriksa sesi Admin...
            </p>
          </div>
        ) : !session ? (
          /* Form Login Supabase Auth */
          <section className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-6">
            <div className="overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_55px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/80">
              <div className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950 px-7 py-8 text-white">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-slate-950">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Akses Terproteksi Supabase Auth
                </span>
                <h1 className="mt-4 font-serif text-2xl font-bold">
                  Login Admin PT Safar Mulia Nusantara
                </h1>
                <p className="mt-2 text-sm text-emerald-100/85">
                  Masuk dengan akun email &amp; password administrator untuk
                  mengelola jamaah, katalog paket, agen, dan pencairan ujrah.
                </p>
              </div>

              <form onSubmit={handleAdminLogin} className="p-7 space-y-5">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-sm font-bold text-slate-900"
                  >
                    Email Admin
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="admin@safarmulia.id"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-2 block min-h-12 w-full rounded-2xl border border-slate-300 bg-slate-50/40 px-4 text-base text-slate-900 focus:border-emerald-800 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-sm font-bold text-slate-900"
                  >
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="Masukkan password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-2 block min-h-12 w-full rounded-2xl border border-slate-300 bg-slate-50/40 px-4 text-base text-slate-900 focus:border-emerald-800 focus:bg-white focus:outline-none"
                  />
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-2xl bg-red-50 p-3.5 text-sm font-semibold text-red-800 ring-1 ring-red-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{authError}</span>
                  </div>
                )}

                <MotionButton
                  type="submit"
                  disabled={authLoading}
                  className="flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-emerald-900 px-6 text-base font-extrabold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
                >
                  {authLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin text-amber-400" aria-hidden="true" />
                      <span>Masuk...</span>
                    </>
                  ) : (
                    <span>Masuk ke Dashboard Admin</span>
                  )}
                </MotionButton>
              </form>
            </div>
          </section>
        ) : (
          /* Dashboard Admin Penuh */
          <div className="space-y-8">
            {/* Header Bar & Toast */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-amber-600">
                  Manajemen Operasional &amp; Kemitraan
                </p>
                <h1 className="mt-1 font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
                  Dashboard Admin SM Tour &amp; Travel
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Login sebagai: <strong>{session.user.email}</strong>
                </p>
              </div>

              <MotionButton
                type="button"
                onClick={fetchAllAdminData}
                disabled={loadingData}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-emerald-900 px-5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw
                  className={`h-4 w-4 text-amber-400 ${
                    loadingData ? "animate-spin" : ""
                  }`}
                  aria-hidden="true"
                />
                <span>Segarkan Data</span>
              </MotionButton>
            </div>

            {toast && (
              <div
                role="status"
                aria-live="polite"
                className={`flex items-center justify-between gap-3 rounded-2xl px-5 py-3.5 text-sm font-semibold shadow-sm ${
                  toast.type === "success"
                    ? "bg-emerald-50 text-emerald-950 ring-1 ring-emerald-300"
                    : "bg-red-50 text-red-900 ring-1 ring-red-200"
                }`}
              >
                <span className="flex items-center gap-2">
                  {toast.type === "success" ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-red-700 shrink-0" aria-hidden="true" />
                  )}
                  {toast.text}
                </span>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  aria-label="Tutup notifikasi"
                  className="p-1 hover:opacity-70 cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* 4 Kartu Ringkasan KPI */}
            <section
              aria-label="Ringkasan KPI"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div className="rounded-3xl bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/80">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Total Prospek Jamaah
                  </p>
                  <Users className="h-5 w-5 text-emerald-800" aria-hidden="true" />
                </div>
                <p className="mt-3 text-3xl font-extrabold text-slate-900">
                  {kpis.totalProspek}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Seluruh pendaftar Pra-WhatsApp
                </p>
              </div>

              <div className="rounded-3xl bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/80">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Jamaah DP / Lunas
                  </p>
                  <UserCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                </div>
                <p className="mt-3 text-3xl font-extrabold text-emerald-900">
                  {kpis.totalDpLunas}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Terkonfirmasi berangkat
                </p>
              </div>

              <div className="rounded-3xl bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/80">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Total Agen Aktif
                  </p>
                  <BadgeCheck className="h-5 w-5 text-amber-600" aria-hidden="true" />
                </div>
                <p className="mt-3 text-3xl font-extrabold text-slate-900">
                  {kpis.totalAgenAktif}{" "}
                  <span className="text-sm font-semibold text-slate-400">
                    / {agenList.length}
                  </span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Mitra syiar terdaftar
                </p>
              </div>

              <div className="rounded-3xl bg-emerald-950 p-5 text-white shadow-[0_10px_30px_rgba(2,28,22,0.16)]">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Ujrah Pending / Cair
                  </p>
                  <Wallet className="h-5 w-5 text-amber-400" aria-hidden="true" />
                </div>
                <p className="mt-3 text-xl font-extrabold text-white">
                  {formatRupiah(kpis.ujrahPending)}
                  <span className="ml-1 text-xs font-medium text-amber-300">
                    Pending
                  </span>
                </p>
                <p className="mt-1 text-xs text-emerald-200">
                  Sudah Cair: <strong>{formatRupiah(kpis.ujrahCair)}</strong>
                </p>
              </div>
            </section>

            {/* 3 Tab Navigasi Manajemen */}
            <div
              role="tablist"
              aria-label="Menu Manajemen Admin"
              className="flex flex-wrap gap-2 rounded-2xl bg-white p-2 shadow-xs ring-1 ring-slate-200/80"
            >
              {(
                [
                  {
                    id: "jamaah" as const,
                    label: `Kelola Jamaah (${jamaahList.length})`,
                    icon: Users,
                  },
                  {
                    id: "paket" as const,
                    label: `Kelola Paket (${paketList.length})`,
                    icon: Package,
                  },
                  {
                    id: "agen" as const,
                    label: `Kelola Agen & Ujrah (${agenList.length})`,
                    icon: Wallet,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={active}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex min-h-11 flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                      active
                        ? "bg-emerald-900 text-white shadow-xs"
                        : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-900"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${active ? "text-amber-400" : ""}`}
                      aria-hidden="true"
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* ================= TAB A: KELOLA JAMAAH ================= */}
            {activeTab === "jamaah" && (
              <section
                id="panel-jamaah"
                role="tabpanel"
                aria-labelledby="tab-jamaah"
                className="rounded-3xl bg-white p-6 shadow-[0_12px_35px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/80 space-y-6"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-slate-900">
                      Daftar Pendaftar &amp; Status Jamaah
                    </h2>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
                      Mengubah status ke <strong>DP</strong> atau{" "}
                      <strong>Lunas</strong> pada jamaah bermitra akan otomatis
                      membuat catatan ujrah Rp 1.000.000 (dapat diedit).
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        placeholder="Cari nama / kode booking / agen..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="min-h-11 w-full sm:w-64 rounded-full border border-slate-300 bg-slate-50/50 pl-10 pr-4 text-sm text-slate-900 focus:border-emerald-800 focus:bg-white focus:outline-none"
                      />
                    </div>

                    <select
                      aria-label="Filter status jamaah"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="min-h-11 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 focus:border-emerald-800 focus:outline-none"
                    >
                      <option value="Semua">Semua Status</option>
                      {JAMAAH_STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {filteredJamaah.length === 0 ? (
                  <div className="rounded-2xl bg-slate-50 p-10 text-center text-sm text-slate-500">
                    Tidak ada data jamaah yang cocok dengan filter saat ini.
                  </div>
                ) : (
                  <div
                    tabIndex={0}
                    role="region"
                    aria-label="Tabel kelola jamaah"
                    className="sm-table-wrapper rounded-2xl ring-1 ring-slate-200/70"
                  >
                    <table className="sm-responsive-table text-left text-sm">
                      <thead className="bg-slate-950 text-xs font-bold uppercase tracking-wider text-amber-300">
                        <tr>
                          <th scope="col" className="px-4 py-3.5">
                            Jamaah &amp; Booking
                          </th>
                          <th scope="col" className="px-4 py-3.5">
                            WA &amp; Asal
                          </th>
                          <th scope="col" className="px-4 py-3.5">
                            Paket &amp; Mitra
                          </th>
                          <th scope="col" className="px-4 py-3.5">
                            Status Jamaah
                          </th>
                          <th scope="col" className="px-4 py-3.5">
                            Ujrah Mitra
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {filteredJamaah.map((j) => {
                          const trx = trxByJamaahId.get(j.id);
                          const isEditingThis = editingTrxId === trx?.id;
                          return (
                            <tr key={j.id} className="hover:bg-slate-50/70">
                              <th scope="row" className="px-4 py-4 font-normal">
                                <div className="flex flex-col">
                                  <span className="font-bold text-slate-900">
                                    {j.nama_lengkap}
                                  </span>
                                  <span className="font-mono text-xs font-bold text-emerald-800">
                                    {j.kode_booking}
                                  </span>
                                  <span className="text-[11px] text-slate-400">
                                    {formatDateId(j.created_at)}
                                  </span>
                                </div>
                              </th>

                              <td data-label="WA & Asal" className="px-4 py-4">
                                <div className="flex flex-col sm:items-start">
                                  <span className="font-semibold text-slate-900">
                                    {j.no_wa}
                                  </span>
                                  <span className="text-xs text-slate-500">
                                    {j.asal_wilayah ||
                                      extractOriginFromNote(j.catatan)}
                                  </span>
                                </div>
                              </td>

                              <td
                                data-label="Paket & Mitra"
                                className="px-4 py-4"
                              >
                                <div className="flex flex-col sm:items-start gap-1">
                                  <span className="font-semibold text-slate-800">
                                    {j.nama_paket}
                                  </span>
                                  {j.kode_agen ? (
                                    <span className="inline-flex w-fit rounded-full bg-amber-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-900 ring-1 ring-amber-200">
                                      Mitra: {j.kode_agen}
                                    </span>
                                  ) : (
                                    <span className="text-xs text-slate-400">
                                      Langsung Website
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td
                                data-label="Status Jamaah"
                                className="px-4 py-4"
                              >
                                <select
                                  aria-label={`Ubah status ${j.nama_lengkap}`}
                                  value={j.status}
                                  disabled={updatingJamaahId === j.id}
                                  onChange={(e) =>
                                    handleUpdateJamaahStatus(
                                      j,
                                      e.target.value as JamaahStatus
                                    )
                                  }
                                  className={`min-h-10 rounded-full px-3.5 py-1 text-xs font-extrabold cursor-pointer border-0 ring-1 ring-black/5 ${
                                    STATUS_BADGE_STYLE[j.status] ??
                                    "bg-slate-100 text-slate-800"
                                  }`}
                                >
                                  {JAMAAH_STATUS_OPTIONS.map((opt) => (
                                    <option
                                      key={opt}
                                      value={opt}
                                      className="bg-white text-slate-900"
                                    >
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              </td>

                              <td data-label="Ujrah Mitra" className="px-4 py-4">
                                {trx ? (
                                  isEditingThis ? (
                                    <div className="flex items-center gap-1.5">
                                      <input
                                        type="number"
                                        min={0}
                                        step={50000}
                                        value={editingNominal}
                                        onChange={(e) =>
                                          setEditingNominal(e.target.value)
                                        }
                                        className="w-28 rounded-lg border border-emerald-700 px-2 py-1 text-xs font-bold text-slate-900"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleSaveNominalUjrah(trx.id)
                                        }
                                        className="rounded-lg bg-emerald-900 px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
                                      >
                                        Simpan
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingTrxId(null)}
                                        className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600 cursor-pointer"
                                      >
                                        Batal
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex flex-col sm:items-start gap-1">
                                      <div className="inline-flex items-center gap-1.5">
                                        <span className="font-bold text-emerald-900">
                                          {formatRupiah(
                                            Number(trx.nominal_ujrah)
                                          )}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setEditingTrxId(trx.id);
                                            setEditingNominal(
                                              String(trx.nominal_ujrah)
                                            );
                                          }}
                                          aria-label="Edit nominal ujrah"
                                          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-emerald-900 cursor-pointer"
                                        >
                                          <Edit3
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                          />
                                        </button>
                                      </div>
                                      <span
                                        className={`inline-flex w-fit rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                          trx.status_cair === "Cair"
                                            ? "bg-emerald-100 text-emerald-900"
                                            : "bg-amber-100 text-amber-900"
                                        }`}
                                      >
                                        {trx.status_cair}
                                      </span>
                                    </div>
                                  )
                                ) : j.agen_id ? (
                                  <span className="text-xs text-slate-400">
                                    Otomatis saat DP/Lunas
                                  </span>
                                ) : (
                                  <span className="text-xs text-slate-400">
                                    —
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
              </section>
            )}

            {/* ================= TAB B: KELOLA PAKET ================= */}
            {activeTab === "paket" && (
              <section
                id="panel-paket"
                role="tabpanel"
                aria-labelledby="tab-paket"
                className="space-y-6"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-3xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-slate-900">
                      Manajemen Katalog Paket Umrah &amp; Haji
                    </h2>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
                      Setiap penambahan, edit, atau perubahan status aktif akan
                      langsung memperbarui halaman utama (/).
                    </p>
                  </div>
                  <MotionButton
                    type="button"
                    onClick={openCreatePaketForm}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-amber-500 px-5 text-sm font-extrabold text-slate-950 shadow-xs hover:bg-amber-400 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Tambah Paket Baru</span>
                  </MotionButton>
                </div>

                {showPaketForm && (
                  <form
                    onSubmit={handleSavePaket}
                    className="rounded-3xl bg-white p-6 sm:p-8 shadow-md ring-2 ring-emerald-900/20 space-y-5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-xl font-bold text-slate-900">
                        {paketForm.id ? "Edit Paket" : "Tambah Paket Baru"}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowPaketForm(false)}
                        className="rounded-full p-2 text-slate-500 hover:bg-slate-100 cursor-pointer"
                        aria-label="Tutup form paket"
                      >
                        <X className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-bold text-slate-800">
                          Nama Paket *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Paket Umrah Syawal 2027"
                          value={paketForm.nama_paket}
                          onChange={(e) =>
                            setPaketForm((p) => ({
                              ...p,
                              nama_paket: e.target.value,
                            }))
                          }
                          className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-slate-800">
                          Kategori *
                        </label>
                        <select
                          value={paketForm.kategori}
                          onChange={(e) =>
                            setPaketForm((p) => ({
                              ...p,
                              kategori: e.target.value,
                            }))
                          }
                          className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm font-semibold"
                        >
                          <option value="Umrah">Umrah</option>
                          <option value="Haji Khusus">Haji Khusus</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-slate-800">
                          Harga Tampil *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Rp 36.900.000 atau $4.200"
                          value={paketForm.harga_tampil}
                          onChange={(e) =>
                            setPaketForm((p) => ({
                              ...p,
                              harga_tampil: e.target.value,
                            }))
                          }
                          className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-slate-800">
                          Harga Angka (IDR untuk Kalkulator) *
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          placeholder="Contoh: 36900000"
                          value={paketForm.harga_angka}
                          onChange={(e) =>
                            setPaketForm((p) => ({
                              ...p,
                              harga_angka: e.target.value,
                            }))
                          }
                          className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-slate-800">
                          Jadwal / Estimasi Masa Tunggu *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: 12 Januari 2027"
                          value={paketForm.jadwal_berangkat}
                          onChange={(e) =>
                            setPaketForm((p) => ({
                              ...p,
                              jadwal_berangkat: e.target.value,
                            }))
                          }
                          className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-slate-800">
                          Maskapai / Jalur *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Lion Air / Garuda Indonesia"
                          value={paketForm.maskapai}
                          onChange={(e) =>
                            setPaketForm((p) => ({
                              ...p,
                              maskapai: e.target.value,
                            }))
                          }
                          className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-slate-800">
                          Label Badge
                        </label>
                        <input
                          type="text"
                          placeholder="Contoh: Seat Terbatas / Favorit"
                          value={paketForm.badge}
                          onChange={(e) =>
                            setPaketForm((p) => ({
                              ...p,
                              badge: e.target.value,
                            }))
                          }
                          className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm"
                        />
                      </div>

                      <div className="flex items-end pb-2">
                        <label className="inline-flex items-center gap-2.5 text-sm font-bold text-slate-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={paketForm.aktif}
                            onChange={(e) =>
                              setPaketForm((p) => ({
                                ...p,
                                aktif: e.target.checked,
                              }))
                            }
                            className="h-5 w-5 rounded accent-emerald-900"
                          />
                          <span>Tampilkan Aktif di Halaman Utama</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-800">
                        Daftar Fasilitas (1 fasilitas per baris)
                      </label>
                      <textarea
                        rows={4}
                        placeholder={
                          "Tiket PP Makassar - Jeddah\nHotel Dekat Masjidil Haram & Nabawi\nManasik di Watampone"
                        }
                        value={paketForm.fasilitasText}
                        onChange={(e) =>
                          setPaketForm((p) => ({
                            ...p,
                            fasilitasText: e.target.value,
                          }))
                        }
                        className="mt-1.5 w-full rounded-xl border border-slate-300 p-3.5 text-sm"
                      />
                    </div>

                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setShowPaketForm(false)}
                        className="min-h-11 rounded-full border border-slate-300 px-5 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Batal
                      </button>
                      <MotionButton
                        type="submit"
                        disabled={savingPaket}
                        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-900 px-6 text-sm font-extrabold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
                      >
                        {savingPaket && (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        )}
                        <span>
                          {paketForm.id ? "Simpan Perubahan" : "Simpan Paket"}
                        </span>
                      </MotionButton>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {paketList.map((pkg) => (
                    <article
                      key={pkg.id}
                      className={`flex flex-col justify-between rounded-3xl bg-white p-6 shadow-xs ring-1 ${
                        pkg.aktif
                          ? "ring-slate-200/90"
                          : "ring-slate-200/70 opacity-75"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900">
                            {pkg.kategori}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                              pkg.aktif
                                ? "bg-emerald-100 text-emerald-900"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {pkg.aktif ? "Aktif" : "Nonaktif"}
                          </span>
                        </div>

                        <h3 className="mt-3 font-serif text-xl font-bold text-slate-900">
                          {pkg.nama_paket}
                        </h3>
                        <p className="mt-1 text-2xl font-extrabold text-emerald-900">
                          {pkg.harga_tampil}
                        </p>
                        <p className="mt-2 text-xs text-slate-600">
                          <strong>Jadwal:</strong> {pkg.jadwal_berangkat}
                          <br />
                          <strong>Maskapai:</strong> {pkg.maskapai}
                        </p>
                        {Array.isArray(pkg.fasilitas) &&
                          pkg.fasilitas.length > 0 && (
                            <p className="mt-2 text-xs text-slate-500">
                              {pkg.fasilitas.length} poin fasilitas tercatat
                            </p>
                          )}
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                        <button
                          type="button"
                          onClick={() => openEditPaketForm(pkg)}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-slate-100 px-3.5 text-xs font-bold text-slate-800 hover:bg-slate-200 cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTogglePaketAktif(pkg)}
                          className="inline-flex min-h-10 items-center rounded-full bg-emerald-50 px-3.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
                        >
                          {pkg.aktif ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePaket(pkg)}
                          className="ml-auto inline-flex min-h-10 items-center gap-1 rounded-full bg-red-50 px-3 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* ================= TAB C: KELOLA AGEN & UJRAH ================= */}
            {activeTab === "agen" && (
              <section
                id="panel-agen"
                role="tabpanel"
                aria-labelledby="tab-agen"
                className="space-y-8"
              >
                {/* Bagian 1: Daftar & Tambah Agen */}
                <div className="rounded-3xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80 space-y-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="font-serif text-xl font-bold text-slate-900">
                        Daftar Mitra / Agen Syiar
                      </h2>
                      <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
                        Pantau klik link referral, jumlah jamaah, dan tambahkan
                        mitra baru dengan kode referral otomatis.
                      </p>
                    </div>
                    <MotionButton
                      type="button"
                      onClick={() => setShowAgenForm((prev) => !prev)}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-amber-500 px-5 text-sm font-extrabold text-slate-950 hover:bg-amber-400 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Tambah Agen Baru</span>
                    </MotionButton>
                  </div>

                  {showAgenForm && (
                    <form
                      onSubmit={handleCreateAgen}
                      className="rounded-2xl bg-emerald-50/60 p-5 ring-1 ring-emerald-200/80 space-y-4"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-800">
                            Nama Lengkap Mitra *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Contoh: Ust. Hasan Basri"
                            value={agenName}
                            onChange={(e) =>
                              handleAgenNameChange(e.target.value)
                            }
                            className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-800">
                            Nomor WhatsApp *
                          </label>
                          <input
                            type="tel"
                            required
                            placeholder="0852xxxxxxxx"
                            value={agenWa}
                            onChange={(e) => setAgenWa(e.target.value)}
                            className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-800">
                            Kecamatan / Wilayah
                          </label>
                          <input
                            type="text"
                            placeholder="Contoh: Tanete Riattang"
                            value={agenKecamatan}
                            onChange={(e) => setAgenKecamatan(e.target.value)}
                            className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-800">
                            Kode Agen Unik (Otomatis) *
                          </label>
                          <input
                            type="text"
                            required
                            value={agenCode}
                            onChange={(e) =>
                              setAgenCode(e.target.value.toUpperCase())
                            }
                            className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm font-bold uppercase"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowAgenForm(false)}
                          className="min-h-10 rounded-full border border-slate-300 bg-white px-4 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          Batal
                        </button>
                        <MotionButton
                          type="submit"
                          disabled={savingAgen}
                          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-emerald-900 px-5 text-xs font-extrabold text-white cursor-pointer"
                        >
                          {savingAgen && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          )}
                          <span>Simpan Agen Baru</span>
                        </MotionButton>
                      </div>
                    </form>
                  )}

                  <div
                    tabIndex={0}
                    role="region"
                    aria-label="Tabel performa agen"
                    className="sm-table-wrapper rounded-2xl ring-1 ring-slate-200/70"
                  >
                    <table className="sm-responsive-table text-left text-sm">
                      <thead className="bg-slate-950 text-xs font-bold uppercase tracking-wider text-amber-300">
                        <tr>
                          <th scope="col" className="px-4 py-3.5">
                            Nama &amp; Kode Agen
                          </th>
                          <th scope="col" className="px-4 py-3.5">
                            WA &amp; Wilayah
                          </th>
                          <th scope="col" className="px-4 py-3.5">
                            Klik Link
                          </th>
                          <th scope="col" className="px-4 py-3.5">
                            Total Jamaah
                          </th>
                          <th scope="col" className="px-4 py-3.5">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {agenList.map((a) => {
                          const countJamaah = jamaahList.filter(
                            (j) =>
                              j.agen_id === a.id ||
                              (j.kode_agen &&
                                j.kode_agen.toUpperCase() ===
                                  a.kode_agen.toUpperCase())
                          ).length;
                          return (
                            <tr key={a.id} className="hover:bg-slate-50/70">
                              <th scope="row" className="px-4 py-4 font-normal">
                                <div className="flex flex-col">
                                  <span className="font-bold text-slate-900">
                                    {a.nama_lengkap}
                                  </span>
                                  <span className="font-mono text-xs font-bold text-emerald-800">
                                    {a.kode_agen}
                                  </span>
                                </div>
                              </th>
                              <td
                                data-label="WA & Wilayah"
                                className="px-4 py-4"
                              >
                                <div className="flex flex-col sm:items-start">
                                  <span className="font-semibold text-slate-900">
                                    {a.no_wa}
                                  </span>
                                  <span className="text-xs text-slate-500">
                                    {a.kecamatan || "Kabupaten Bone"}
                                  </span>
                                </div>
                              </td>
                              <td data-label="Klik Link" className="px-4 py-4">
                                <span className="font-extrabold text-slate-900">
                                  {a.jumlah_klik}
                                </span>
                              </td>
                              <td
                                data-label="Total Jamaah"
                                className="px-4 py-4"
                              >
                                <span className="font-extrabold text-emerald-900">
                                  {countJamaah} orang
                                </span>
                              </td>
                              <td data-label="Status" className="px-4 py-4">
                                <button
                                  type="button"
                                  onClick={() => handleToggleAgenStatus(a)}
                                  className={`rounded-full px-3 py-1 text-xs font-extrabold cursor-pointer ${
                                    a.status === "Aktif"
                                      ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
                                      : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                                  }`}
                                >
                                  {a.status}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Bagian 2: Pencairan Ujrah (transaksi_referral) */}
                <div className="rounded-3xl bg-white p-6 shadow-xs ring-1 ring-slate-200/80 space-y-5">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-slate-900">
                      Pencairan Ujrah Mitra (Transaksi Referral)
                    </h2>
                    <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
                      Klik <strong>&ldquo;Tandai Cair&rdquo;</strong> saat ujrah
                      mitra sudah ditransfer untuk mengisi tanggal pencairan
                      secara otomatis.
                    </p>
                  </div>

                  {transaksiList.length === 0 ? (
                    <div className="rounded-2xl bg-slate-50 p-8 text-center text-sm text-slate-500">
                      Belum ada transaksi ujrah tercatat. Ubah status jamaah
                      bermitra menjadi <strong>DP</strong> atau{" "}
                      <strong>Lunas</strong> di tab Kelola Jamaah untuk membuat
                      catatan ujrah otomatis.
                    </div>
                  ) : (
                    <div
                      tabIndex={0}
                      role="region"
                      aria-label="Tabel pencairan ujrah"
                      className="sm-table-wrapper rounded-2xl ring-1 ring-slate-200/70"
                    >
                      <table className="sm-responsive-table text-left text-sm">
                        <thead className="bg-slate-950 text-xs font-bold uppercase tracking-wider text-amber-300">
                          <tr>
                            <th scope="col" className="px-4 py-3.5">
                              Mitra Agen
                            </th>
                            <th scope="col" className="px-4 py-3.5">
                              Jamaah
                            </th>
                            <th scope="col" className="px-4 py-3.5">
                              Nominal Ujrah
                            </th>
                            <th scope="col" className="px-4 py-3.5">
                              Status &amp; Tanggal Cair
                            </th>
                            <th scope="col" className="px-4 py-3.5">
                              Aksi
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {transaksiList.map((t) => {
                            const agen = agenById.get(t.agen_id);
                            const jamaah = jamaahById.get(t.jamaah_id);
                            return (
                              <tr key={t.id} className="hover:bg-slate-50/70">
                                <th
                                  scope="row"
                                  className="px-4 py-4 font-normal"
                                >
                                  <div className="flex flex-col">
                                    <span className="font-bold text-slate-900">
                                      {agen?.nama_lengkap ?? "Mitra Agen"}
                                    </span>
                                    <span className="font-mono text-xs font-bold text-emerald-800">
                                      {agen?.kode_agen ?? t.agen_id.slice(0, 8)}
                                    </span>
                                  </div>
                                </th>
                                <td data-label="Jamaah" className="px-4 py-4">
                                  <div className="flex flex-col sm:items-start">
                                    <span className="font-semibold text-slate-900">
                                      {jamaah?.nama_lengkap ?? "—"}
                                    </span>
                                    <span className="font-mono text-xs text-slate-500">
                                      {jamaah?.kode_booking ?? ""}
                                    </span>
                                  </div>
                                </td>
                                <td
                                  data-label="Nominal Ujrah"
                                  className="px-4 py-4"
                                >
                                  <span className="font-extrabold text-emerald-900">
                                    {formatRupiah(Number(t.nominal_ujrah))}
                                  </span>
                                </td>
                                <td
                                  data-label="Status & Tanggal Cair"
                                  className="px-4 py-4"
                                >
                                  <div className="flex flex-col sm:items-start gap-1">
                                    <span
                                      className={`inline-flex w-fit rounded-full px-3 py-0.5 text-xs font-extrabold ${
                                        t.status_cair === "Cair"
                                          ? "bg-emerald-100 text-emerald-900"
                                          : "bg-amber-100 text-amber-900"
                                      }`}
                                    >
                                      {t.status_cair}
                                    </span>
                                    {t.tanggal_cair && (
                                      <span className="text-[11px] text-slate-500">
                                        {formatDateId(t.tanggal_cair)}
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td data-label="Aksi" className="px-4 py-4">
                                  {t.status_cair !== "Cair" ? (
                                    <MotionButton
                                      type="button"
                                      onClick={() => handleMarkUjrahCair(t)}
                                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-emerald-900 px-4 text-xs font-extrabold text-white hover:bg-emerald-800 cursor-pointer"
                                    >
                                      <CheckCircle2
                                        className="h-3.5 w-3.5 text-amber-400"
                                        aria-hidden="true"
                                      />
                                      <span>Tandai Cair</span>
                                    </MotionButton>
                                  ) : (
                                    <span className="text-xs font-semibold text-emerald-700">
                                      Selesai Dicairkan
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
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
