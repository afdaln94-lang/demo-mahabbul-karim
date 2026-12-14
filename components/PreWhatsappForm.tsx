"use client";

import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  Copy,
  Info,
  Loader2,
  MessageCircle,
  Send,
  UserCheck,
  X,
} from "lucide-react";
import { FormEvent, useState } from "react";
import {
  BONE_DISTRICTS_SUGGESTIONS,
  COMPANY_INFO,
  TravelPackage,
} from "@/lib/mockData";
import { generateBookingCode, StoredReferral } from "@/lib/storage";
import { supabase } from "@/lib/supabase";
import { FadeInSection, MotionButton } from "./MotionPrimitives";

interface PreWhatsappFormProps {
  packages: TravelPackage[];
  selectedPackageId: string;
  onChangePackageId: (packageId: string) => void;
  activeReferral: StoredReferral | null;
  onClearReferral: () => void;
}

interface SubmittedResult {
  bookingCode: string;
  fullName: string;
  packageName: string;
  whatsappMessage: string;
  whatsappUrl: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function PreWhatsappForm({
  packages,
  selectedPackageId,
  onChangePackageId,
  activeReferral,
  onClearReferral,
}: PreWhatsappFormProps) {
  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [origin, setOrigin] = useState("");
  const [touched, setTouched] = useState<{
    fullName: boolean;
    whatsapp: boolean;
    origin: boolean;
  }>({ fullName: false, whatsapp: false, origin: false });
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmittedResult | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);

  const selectedPackage =
    packages.find((p) => p.id === selectedPackageId) ?? packages[0];

  const isNameInvalid = fullName.trim().length < 3;
  const cleanedDigits = whatsapp.replace(/\D/g, "");
  const isWhatsappInvalid =
    cleanedDigits.length < 9 || cleanedDigits.length > 15;
  const isOriginInvalid = origin.trim().length < 3;

  const showNameError = (touched.fullName || submitAttempted) && isNameInvalid;
  const showWhatsappError =
    (touched.whatsapp || submitAttempted) && isWhatsappInvalid;
  const showOriginError = (touched.origin || submitAttempted) && isOriginInvalid;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitAttempted(true);
    setSubmitError(null);

    if (
      isNameInvalid ||
      isWhatsappInvalid ||
      isOriginInvalid ||
      !selectedPackage
    ) {
      return;
    }

    setSubmitting(true);

    try {
      const bookingCode = generateBookingCode();
      const referralLabel = activeReferral
        ? activeReferral.agentName !== activeReferral.code
          ? `${activeReferral.agentName} (${activeReferral.code})`
          : activeReferral.code
        : "Pendaftaran Langsung Website";

      const trimmedName = fullName.trim();
      const trimmedWa = whatsapp.trim();
      const trimmedOrigin = origin.trim();

      if (!trimmedOrigin) {
        setSubmitError("Mohon isi Asal Kecamatan di Bone / Kota Perantau.");
        setSubmitting(false);
        return;
      }

      const { error } = await supabase.from("jamaah").insert({
        kode_booking: bookingCode,
        nama_lengkap: trimmedName,
        no_wa: trimmedWa,
        asal_wilayah: trimmedOrigin,
        paket_id: UUID_REGEX.test(selectedPackage.id)
          ? selectedPackage.id
          : null,
        nama_paket: selectedPackage.name,
        agen_id:
          activeReferral?.agenId && UUID_REGEX.test(activeReferral.agenId)
            ? activeReferral.agenId
            : null,
        kode_agen: activeReferral?.code ?? null,
        status: "Baru",
      });

      if (error) {
        throw new Error(error.message);
      }

      const whatsappMessage = [
        `Assalamu'alaikum Admin PT Safar Mulia Nusantara (SM Tour & Travel),`,
        ``,
        `Saya ingin konsultasi & amankan seat dengan data berikut:`,
        `• Kode Booking: ${bookingCode}`,
        `• Nama Lengkap: ${trimmedName}`,
        `• No. WhatsApp: ${trimmedWa}`,
        `• Asal Kecamatan / Kota: ${trimmedOrigin}`,
        `• Pilihan Paket: ${selectedPackage.name}`,
        `• Kode Mitra / Agen: ${referralLabel}`,
        ``,
        `Mohon informasi ketersediaan seat & langkah pendaftarannya. Terima kasih.`,
      ].join("\n");

      const whatsappUrl = `https://wa.me/${COMPANY_INFO.demoTesterWhatsappNumber}?text=${encodeURIComponent(
        whatsappMessage
      )}`;

      setResult({
        bookingCode,
        fullName: fullName.trim(),
        packageName: selectedPackage.name,
        whatsappMessage,
        whatsappUrl,
      });
      setCopiedMessage(false);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal menyimpan pendaftaran ke database.";
      setSubmitError(
        `Maaf, pendaftaran belum berhasil tersimpan (${msg}). Silakan coba lagi beberapa saat.`
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyPreview() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.whatsappMessage);
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2500);
    } catch {
      // noop
    }
  }

  const activeReferralBadgeText = activeReferral
    ? activeReferral.agentName !== activeReferral.code
      ? `${activeReferral.agentName} (${activeReferral.code})`
      : activeReferral.code
    : null;

  return (
    <section
      id="daftar-seat"
      className="bg-slate-50/75 py-20 sm:py-28 border-t border-slate-200/60"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Informasi Samping */}
          <FadeInSection className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-amber-600">
                Formulir Pra-WhatsApp
              </p>
              <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Amankan Seat &amp; Konsultasi via WhatsApp
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Isi data singkat untuk memperoleh{" "}
                <strong className="text-slate-800">Kode Booking Resmi</strong>{" "}
                yang langsung tersimpan di sistem PT Safar Mulia Nusantara serta
                pesan WhatsApp otomatis untuk tim Admin SM.
              </p>
            </div>

            {activeReferralBadgeText ? (
              <div className="rounded-2xl bg-amber-50/90 p-5 ring-1 ring-amber-300/80">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <UserCheck
                      className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-extrabold text-amber-950">
                        Direkomendasikan oleh Mitra: {activeReferralBadgeText}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-amber-900/90">
                        Tersimpan otomatis di perangkat ini selama 30 hari agar
                        pencatatan ujrah mitra terhubung akurat di sistem.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onClearReferral}
                    aria-label="Hapus kode mitra"
                    title="Hapus kode mitra"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-amber-800 hover:bg-amber-200/70 cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200/80">
                <p className="text-sm font-bold text-slate-800">
                  Pelacakan Mitra Otomatis (?ref=)
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Buka{" "}
                  <a
                    href="/agen"
                    className="font-bold text-emerald-800 underline hover:text-emerald-700"
                  >
                    Portal Agen (/agen)
                  </a>{" "}
                  atau tambahkan{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-900">
                    ?ref=UST-AHMAD
                  </code>{" "}
                  di URL untuk menguji rekomendasi mitra yang terhubung ke
                  database.
                </p>
              </div>
            )}

            <div className="rounded-2xl bg-emerald-50/75 p-5 text-sm text-emerald-950 ring-1 ring-emerald-200/70">
              <div className="flex items-start gap-2.5">
                <Info
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-800"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="font-bold">Catatan Nomor WhatsApp Presentasi</p>
                  <p className="text-xs leading-relaxed text-emerald-900">
                    Tombol WhatsApp pada versi uji coba ini diarahkan ke nomor
                    WA tester{" "}
                    <strong className="font-mono">
                      {COMPANY_INFO.demoTesterWhatsappNumber}
                    </strong>
                    . Saat tayang penuh, tujuan WA dapat dialihkan ke nomor
                    Admin SM{" "}
                    <strong>{COMPANY_INFO.liveAdminWhatsappDisplay}</strong>.
                  </p>
                </div>
              </div>
            </div>
          </FadeInSection>

          {/* Kartu Formulir Minimalis */}
          <FadeInSection
            delay={0.08}
            className="lg:col-span-7 rounded-[2rem] bg-white p-6 sm:p-10 shadow-[0_18px_50px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/80"
          >
            {activeReferralBadgeText && (
              <div className="mb-6 inline-flex flex-wrap items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-xs sm:text-sm font-bold text-emerald-900 ring-1 ring-emerald-200">
                <BadgeCheck
                  className="h-4 w-4 text-emerald-700 shrink-0"
                  aria-hidden="true"
                />
                <span>Direkomendasikan oleh Mitra: {activeReferralBadgeText}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div>
                <label
                  htmlFor="jamaah-name"
                  className="block text-base font-bold text-slate-900"
                >
                  Nama Lengkap Calon Jamaah <span className="text-red-600">*</span>
                </label>
                <p id="jamaah-name-hint" className="mt-0.5 text-xs text-slate-500">
                  Sesuai KTP atau nama panggilan yang mudah dihubungi admin.
                </p>
                <input
                  id="jamaah-name"
                  name="fullName"
                  type="text"
                  required
                  minLength={3}
                  autoComplete="name"
                  placeholder="Contoh: H. Andi Baso / Ibu Hj. Kartini"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, fullName: true }))
                  }
                  aria-invalid={showNameError ? "true" : "false"}
                  aria-describedby={
                    showNameError
                      ? "jamaah-name-hint jamaah-name-error"
                      : "jamaah-name-hint"
                  }
                  className="sm-input mt-2 block min-h-13 w-full rounded-2xl border border-slate-300 bg-slate-50/40 px-4 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-800 focus:bg-white focus:outline-none"
                />
                {showNameError && (
                  <p
                    id="jamaah-name-error"
                    className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-red-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Mohon isi nama lengkap minimal 3 huruf.</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="jamaah-wa"
                  className="block text-base font-bold text-slate-900"
                >
                  Nomor WhatsApp Aktif <span className="text-red-600">*</span>
                </label>
                <p id="jamaah-wa-hint" className="mt-0.5 text-xs text-slate-500">
                  Format: 08xxxxxxxxxx (minimal 9 digit angka).
                </p>
                <input
                  id="jamaah-wa"
                  name="whatsapp"
                  type="tel"
                  inputMode="tel"
                  required
                  autoComplete="tel"
                  placeholder="Contoh: 0852-4200-1234"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, whatsapp: true }))
                  }
                  aria-invalid={showWhatsappError ? "true" : "false"}
                  aria-describedby={
                    showWhatsappError
                      ? "jamaah-wa-hint jamaah-wa-error"
                      : "jamaah-wa-hint"
                  }
                  className="sm-input mt-2 block min-h-13 w-full rounded-2xl border border-slate-300 bg-slate-50/40 px-4 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-800 focus:bg-white focus:outline-none"
                />
                {showWhatsappError && (
                  <p
                    id="jamaah-wa-error"
                    className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-red-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Masukkan nomor WhatsApp yang valid (9–15 digit angka).
                    </span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="jamaah-origin"
                  className="block text-base font-bold text-slate-900"
                >
                  Asal Kecamatan di Bone / Kota Perantau{" "}
                  <span className="text-red-600">*</span>
                </label>
                <p
                  id="jamaah-origin-hint"
                  className="mt-0.5 text-xs text-slate-500"
                >
                  Ketik kecamatan di Kabupaten Bone atau kota domisili perantau.
                </p>
                <input
                  id="jamaah-origin"
                  name="origin"
                  type="text"
                  list="bone-districts-list"
                  required
                  minLength={3}
                  autoComplete="address-level2"
                  placeholder="Contoh: Kec. Tanete Riattang / Perantau Bone di Makassar"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, origin: true }))
                  }
                  aria-invalid={showOriginError ? "true" : "false"}
                  aria-describedby={
                    showOriginError
                      ? "jamaah-origin-hint jamaah-origin-error"
                      : "jamaah-origin-hint"
                  }
                  className="sm-input mt-2 block min-h-13 w-full rounded-2xl border border-slate-300 bg-slate-50/40 px-4 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-800 focus:bg-white focus:outline-none"
                />
                <datalist id="bone-districts-list">
                  {BONE_DISTRICTS_SUGGESTIONS.map((district) => (
                    <option key={district} value={district} />
                  ))}
                </datalist>
                {showOriginError && (
                  <p
                    id="jamaah-origin-error"
                    className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-red-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Mohon isi asal kecamatan atau kota domisili Anda.</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="jamaah-package"
                  className="block text-base font-bold text-slate-900"
                >
                  Pilihan Paket Ibadah <span className="text-red-600">*</span>
                </label>
                <p
                  id="jamaah-package-hint"
                  className="mt-0.5 text-xs text-slate-500"
                >
                  Otomatis terisi saat Anda memilih dari katalog atau kalkulator.
                </p>
                <select
                  id="jamaah-package"
                  name="packageId"
                  value={selectedPackageId}
                  onChange={(e) => onChangePackageId(e.target.value)}
                  aria-describedby="jamaah-package-hint"
                  className="mt-2 block min-h-13 w-full rounded-2xl border border-slate-300 bg-slate-50/40 px-4 text-base font-semibold text-slate-900 transition-colors focus:border-emerald-800 focus:bg-white focus:outline-none"
                >
                  {packages.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name} — {pkg.harga_tampil ?? pkg.priceDisplay}
                    </option>
                  ))}
                </select>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-800 ring-1 ring-red-200"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <MotionButton
                type="submit"
                disabled={submitting || packages.length === 0}
                className="flex min-h-14 w-full items-center justify-center gap-2.5 rounded-full bg-emerald-900 px-6 py-3.5 text-base font-extrabold text-white shadow-[0_12px_30px_rgba(6,78,59,0.2)] transition-colors hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin text-amber-400" aria-hidden="true" />
                    <span>Menyimpan Data Pendaftaran...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5 text-amber-400" aria-hidden="true" />
                    <span>Buat Kode Booking &amp; Pratinjau WhatsApp</span>
                  </>
                )}
              </MotionButton>
            </form>

            {result && (
              <div
                role="status"
                aria-live="polite"
                className="mt-8 rounded-3xl bg-emerald-50/90 p-6 ring-1 ring-emerald-300/80 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-emerald-950">
                    <CheckCircle2
                      className="h-6 w-6 text-emerald-700 shrink-0"
                      aria-hidden="true"
                    />
                    <h3 className="text-lg font-extrabold">
                      Pendaftaran Tersimpan di Sistem!
                    </h3>
                  </div>
                  <span className="rounded-full bg-slate-900 px-3.5 py-1.5 font-mono text-sm font-extrabold text-amber-400">
                    {result.bookingCode}
                  </span>
                </div>

                <p className="text-sm text-emerald-900">
                  Data calon jamaah <strong>{result.fullName}</strong> untuk{" "}
                  <strong>{result.packageName}</strong> telah tercatat permanen
                  di database PT Safar Mulia Nusantara. Silakan lanjutkan
                  konfirmasi ke WhatsApp:
                </p>

                <div className="rounded-2xl bg-white p-5 ring-1 ring-emerald-900/10">
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Pratinjau Pesan WhatsApp
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyPreview}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-slate-100 px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-200/70 cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copiedMessage ? "Tersalin!" : "Salin Teks"}</span>
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800">
                    {result.whatsappMessage}
                  </pre>
                </div>

                <a
                  href={result.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-base font-extrabold text-slate-950 shadow-sm transition-colors hover:bg-amber-400"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  <span>Buka WhatsApp Sekarang</span>
                </a>

                <p className="text-xs leading-relaxed text-slate-600">
                  *Tautan WA diarahkan ke nomor WA tester{" "}
                  <code className="font-mono font-semibold text-slate-900">
                    {COMPANY_INFO.demoTesterWhatsappNumber}
                  </code>
                  . Kontak Admin SM simulasi di footer adalah{" "}
                  <strong>{COMPANY_INFO.liveAdminWhatsappDisplay}</strong>.
                </p>
              </div>
            )}
          </FadeInSection>
        </div>
      </div>
    </section>
  );
}
