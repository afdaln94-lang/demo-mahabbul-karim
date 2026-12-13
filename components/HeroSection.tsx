"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownRight,
  Calculator,
  CalendarDays,
  CheckCircle2,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Star,
  Video,
} from "lucide-react";
import { useState } from "react";
import { COMPANY_INFO, TravelPackage, TRUST_BADGES } from "@/lib/mockData";
import { MotionButton } from "./MotionPrimitives";

interface HeroSectionProps {
  onClickWhatsappCta: () => void;
  onClickCalculatorCta: () => void;
  activeReferralLabel?: string | null;
  featuredPackage?: TravelPackage;
}

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroSection({
  onClickWhatsappCta,
  onClickCalculatorCta,
  activeReferralLabel,
  featuredPackage,
}: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-emerald-950 text-white">
      {/* Background gambar Masjidil Haram (/images/hero-makkah.jpg) dengan fallback gradasi emerald elegan */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {!heroImgFailed ? (
          <img
            src="/images/hero-makkah.jpg"
            alt=""
            onError={() => setHeroImgFailed(true)}
            className="h-full w-full object-cover object-center scale-[1.02]"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(ellipse_at_top_right,_rgba(245,158,11,0.22),_transparent_55%),linear-gradient(135deg,#022c22_0%,#064e3b_55%,#022c22_100%)]" />
        )}

        {/* Dark Emerald Gradient Overlay: lebih lembut di tengah agar siluet Masjidil Haram tetap terasa elegan di HP */}
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/80 via-emerald-950/60 to-emerald-950/88" />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/55 via-emerald-950/15 to-emerald-950/30" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-28 sm:px-6 sm:pb-24 sm:pt-42 lg:pb-28 lg:pt-48">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
          {/* Kolom Kiri — Headline & CTA Utama */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: LUXURY_EASE }}
            className="lg:col-span-7 space-y-5 md:space-y-7"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-emerald-950/55 font-semibold tracking-wide text-emerald-100/95 backdrop-blur-md ${
                  activeReferralLabel
                    ? "px-3 py-1 text-xs"
                    : "px-3.5 py-1.5 text-xs sm:text-sm"
                }`}
              >
                <MapPin
                  className="h-3.5 w-3.5 text-amber-400 shrink-0"
                  aria-hidden="true"
                />
                <span className="sm:hidden">Watampone, Kab. Bone</span>
                <span className="hidden sm:inline">
                  Watampone, Kabupaten Bone &bull; Sulawesi Selatan
                </span>
              </span>

              {activeReferralLabel && (
                <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-amber-400/15 border border-amber-400/40 px-3 py-1.5 text-xs font-semibold text-amber-200 backdrop-blur-md">
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0 text-amber-300"
                    aria-hidden="true"
                  />
                  <span className="truncate">Mitra: {activeReferralLabel}</span>
                </span>
              )}
            </div>

            <div className="space-y-4 md:space-y-5">
              <h1 className="font-serif text-[28px] sm:text-4xl md:text-5xl lg:text-[3.35rem] font-bold leading-[1.18] tracking-tight text-white">
                Perjalanan Suci Lebih Tenang,{" "}
                <span className="text-amber-400">
                  Berangkat Terbimbing dari Kabupaten Bone
                </span>
              </h1>
              <p className="max-w-xl text-sm sm:text-base md:text-lg leading-relaxed text-emerald-50/90">
                Pendampingan Umrah &amp; Haji Khusus terpercaya bersama{" "}
                <strong className="font-semibold text-white">
                  {COMPANY_INFO.legalName}
                </strong>{" "}
                &mdash; manasik di Watampone hingga Tanah Suci.
              </p>
            </div>

            {/* Dua Tombol CTA Utama — Tombol kuning eksklusif untuk CTA WhatsApp */}
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:gap-3.5 md:pt-2">
              <MotionButton
                type="button"
                onClick={onClickWhatsappCta}
                className="inline-flex min-h-12 md:min-h-14 w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-amber-500 px-6 md:px-7 py-3.5 text-sm md:text-base font-extrabold text-slate-950 shadow-[0_12px_30px_rgba(245,158,11,0.28)] transition-colors hover:bg-amber-400 cursor-pointer"
              >
                <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Amankan Seat via WhatsApp</span>
              </MotionButton>

              <MotionButton
                type="button"
                onClick={onClickCalculatorCta}
                className="inline-flex min-h-12 md:min-h-14 w-full sm:w-auto items-center justify-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-6 md:px-7 py-3.5 text-sm md:text-base font-bold text-white backdrop-blur-md transition-colors hover:bg-white/20 hover:border-amber-300/60 cursor-pointer"
              >
                <Calculator
                  className="h-5 w-5 text-amber-400 shrink-0"
                  aria-hidden="true"
                />
                <span>Hitung Tabungan Umroh</span>
              </MotionButton>
            </div>
          </motion.div>

          {/* Kolom Kanan — Kartu Jadwal Terdekat Bergaya Kaca Gelap Minimalis */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease: LUXURY_EASE }}
            className="lg:col-span-5"
          >
            <div className="rounded-3xl border border-white/15 bg-slate-950/55 p-6 sm:p-7 backdrop-blur-xl shadow-[0_20px_50px_rgba(2,28,22,0.45)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-400">
                    Keberangkatan Terdekat
                  </p>
                  <h2 className="mt-1.5 font-serif text-2xl font-bold text-white">
                    {featuredPackage?.name ?? "Paket Umrah Januari 2027"}
                  </h2>
                </div>
                <span className="shrink-0 rounded-full bg-amber-500/95 px-3 py-1 text-xs font-extrabold text-slate-950">
                  {featuredPackage?.badge ?? "Seat Terbatas"}
                </span>
              </div>

              <div className="mt-6 flex items-baseline justify-between gap-4 border-y border-white/10 py-5">
                <div>
                  <p className="text-xs font-medium text-emerald-200/85">
                    Mulai dari
                  </p>
                  <p className="mt-0.5 text-3xl font-extrabold tracking-tight text-amber-400">
                    {featuredPackage?.priceDisplay ?? "Rp 36.900.000"}
                  </p>
                </div>
                <div className="text-right text-sm text-emerald-50/90 space-y-1">
                  <p className="inline-flex items-center justify-end gap-1.5 font-semibold">
                    <CalendarDays
                      className="h-4 w-4 text-amber-400"
                      aria-hidden="true"
                    />
                    {featuredPackage?.scheduleOrWaitValue ?? "12 Januari 2027"}
                  </p>
                  <p className="text-xs text-emerald-200/80">
                    {featuredPackage?.airline ?? "Lion Air"}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <p className="text-xs sm:text-sm leading-relaxed text-emerald-100/85">
                  Tersedia pula <strong className="text-white">Umrah Ramadhan</strong>{" "}
                  &amp; <strong className="text-white">Porsi Haji Khusus ($4.200)</strong>.
                </p>
                <a
                  href="#paket-unggulan"
                  className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-4 text-xs sm:text-sm font-bold text-amber-300 transition-colors hover:bg-white/20"
                >
                  <span>Paket</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Strip 3 Badge Kepercayaan — Minimalis, Ringkas, Kontras Tinggi */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.22, ease: LUXURY_EASE }}
          className="mt-12 grid grid-cols-1 gap-3 border-t border-white/15 pt-8 sm:grid-cols-3 sm:gap-6"
        >
          {TRUST_BADGES.map((badge) => {
            const Icon =
              badge.iconKey === "star"
                ? Star
                : badge.iconKey === "video"
                ? Video
                : ShieldCheck;

            return (
              <div
                key={badge.id}
                className="flex items-start gap-3.5 rounded-2xl bg-white/[0.06] px-4 py-3.5 backdrop-blur-md border border-white/10"
              >
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-amber-300">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold leading-snug text-white">
                    {badge.label}
                  </p>
                  <p className="mt-0.5 text-xs text-emerald-100/75">
                    {badge.subtext}
                  </p>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
