"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  ListChecks,
  Plane,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { TravelPackage } from "@/lib/mockData";
import { useHorizontalCarousel } from "@/lib/useHorizontalCarousel";
import {
  FadeInSection,
  MotionButton,
  StaggerItem,
} from "./MotionPrimitives";

interface PackagesSectionProps {
  packages: TravelPackage[];
  loading?: boolean;
  selectedPackageId: string;
  onSelectPackage: (pkg: TravelPackage) => void;
}

export function PackagesSection({
  packages,
  loading = false,
  selectedPackageId,
  onSelectPackage,
}: PackagesSectionProps) {
  const prefersReduced = useReducedMotion();
  const [detailPkg, setDetailPkg] = useState<TravelPackage | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const useDesktopCarousel = packages.length > 3;
  const carousel = useHorizontalCarousel(packages.length, prefersReduced);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (detailPkg) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [detailPkg]);

  // Fallback light-dismiss klik luar untuk browser yang belum mendukung closedby="any" (Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };
    const onClose = () => {
      dialog.returnValue = "";
      setDetailPkg(null);
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
      dialog.removeEventListener("close", onClose);
    };
  }, []);

  function handleSelectFromModal(pkg: TravelPackage) {
    dialogRef.current?.close();
    setDetailPkg(null);
    onSelectPackage(pkg);
  }

  return (
    <section
      id="paket-unggulan"
      className="bg-slate-50/75 py-20 sm:py-28 border-y border-slate-200/60"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <FadeInSection className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-amber-600">
              Katalog Paket Unggulan
            </p>
            <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Pilihan Paket Umrah &amp; Porsi Haji Khusus
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Tampilan ringkas agar mudah dibandingkan. Klik{" "}
              <strong className="text-slate-800">
                &ldquo;Lihat Rincian Paket&rdquo;
              </strong>{" "}
              untuk fasilitas lengkap atau langsung pilih paket untuk konsultasi
              WhatsApp.
            </p>
          </div>

          {/* Tombol Panah Kiri-Kanan Desktop (otomatis muncul jika paket > 3) */}
          {useDesktopCarousel && (
            <div className="hidden md:flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => carousel.scrollByCard("prev")}
                disabled={!carousel.canScrollPrev}
                aria-label="Geser paket ke kiri"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 shadow-xs transition-all hover:border-emerald-800 hover:bg-emerald-50 hover:text-emerald-900 disabled:opacity-35 disabled:hover:border-slate-300 disabled:hover:bg-white disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => carousel.scrollByCard("next")}
                disabled={!carousel.canScrollNext}
                aria-label="Geser paket ke kanan"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 shadow-xs transition-all hover:border-emerald-800 hover:bg-emerald-50 hover:text-emerald-900 disabled:opacity-35 disabled:hover:border-slate-300 disabled:hover:bg-white disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </FadeInSection>

        {packages.length === 0 && !loading ? (
          <div className="mt-12 rounded-3xl bg-white p-10 text-center ring-1 ring-slate-200/80">
            <p className="text-base font-semibold text-slate-600">
              Belum ada paket aktif saat ini. Silakan hubungi Admin MK via
              WhatsApp untuk informasi jadwal terbaru.
            </p>
          </div>
        ) : (
          <div className="mt-8 md:mt-12">
            {/* Petunjuk geser halus khusus layar HP (< 768px) */}
            {packages.length > 1 && (
              <div className="mb-3 flex items-center justify-between text-xs font-semibold text-emerald-900/80 md:hidden">
                <span>Geser ke samping untuk melihat paket lain &rarr;</span>
                <span className="rounded-full bg-emerald-100/80 px-2.5 py-0.5 font-bold text-emerald-900">
                  {carousel.activeIndex + 1} / {packages.length}
                </span>
              </div>
            )}

            {/* Mobile: Carousel | Desktop: Smart Grid (<= 3) atau Horizontal Carousel (> 3) */}
            <motion.div
              ref={carousel.scrollerRef}
              tabIndex={0}
              role="region"
              aria-label="Daftar Paket Umrah dan Haji Khusus"
              initial={prefersReduced ? false : "hidden"}
              whileInView={prefersReduced ? undefined : "visible"}
              viewport={{ once: true, amount: 0.15 }}
              variants={
                prefersReduced
                  ? undefined
                  : {
                      hidden: {},
                      visible: {
                        transition: {
                          staggerChildren: 0.1,
                        },
                      },
                    }
              }
              className={
                useDesktopCarousel
                  ? "flex overflow-x-auto snap-x snap-mandatory scroll-smooth gap-4 md:gap-6 pb-5 pt-2 px-4 -mx-4 md:mx-0 md:px-0 no-scrollbar focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500 rounded-3xl"
                  : "flex overflow-x-auto snap-x snap-mandatory scroll-smooth gap-4 pb-5 pt-2 px-4 -mx-4 no-scrollbar md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:mx-0 md:px-0 md:pb-0 md:pt-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500 rounded-3xl"
              }
            >
              {packages.map((pkg, idx) => {
                const isSelected = selectedPackageId === pkg.id;
                const isHighlighted =
                  idx === 0 || pkg.badgeVariant === "amber";

                const badgeClass =
                  pkg.badgeVariant === "amber"
                    ? "bg-amber-500 text-slate-950"
                    : pkg.badgeVariant === "emerald"
                    ? "bg-emerald-900 text-amber-300"
                    : "bg-slate-900 text-amber-300";

                return (
                  <div
                    key={pkg.id}
                    ref={(el) => {
                      carousel.cardRefs.current[idx] = el;
                    }}
                    className={
                      useDesktopCarousel
                        ? "flex w-[85%] shrink-0 snap-center md:w-[calc(33.333%-16px)] md:snap-start"
                        : "flex w-[85%] shrink-0 snap-center md:w-auto"
                    }
                  >
                    <StaggerItem className="flex w-full">
                      <motion.article
                        whileHover={prefersReduced ? undefined : { y: -5 }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                        className={`flex w-full flex-col overflow-hidden rounded-3xl transition-shadow ${
                          isSelected
                            ? "bg-white ring-2 ring-amber-500 shadow-[0_18px_45px_rgba(245,158,11,0.14)]"
                            : isHighlighted
                            ? "bg-white ring-1 ring-emerald-900/20 shadow-[0_14px_40px_rgba(6,78,59,0.09)] hover:shadow-[0_20px_50px_rgba(6,78,59,0.14)]"
                            : "bg-white ring-1 ring-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.04)] hover:shadow-[0_18px_45px_rgba(15,23,42,0.08)]"
                        }`}
                      >
                        {/* Header Kartu Minimalis */}
                        <div
                          className={`p-7 pb-6 ${
                            isHighlighted
                              ? "bg-gradient-to-br from-emerald-950 to-emerald-900 text-white"
                              : "bg-white text-slate-900 border-b border-slate-100"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${badgeClass}`}
                            >
                              <Sparkles
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              {pkg.badge}
                            </span>
                            {isSelected && (
                              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                                Terpilih
                              </span>
                            )}
                          </div>

                          <h3
                            className={`mt-5 font-serif text-2xl font-bold leading-snug ${
                              isHighlighted ? "text-white" : "text-slate-900"
                            }`}
                          >
                            {pkg.name}
                          </h3>

                          <div className="mt-5">
                            {pkg.priceSubLabel && (
                              <p
                                className={`text-xs font-semibold ${
                                  isHighlighted
                                    ? "text-emerald-200/90"
                                    : "text-slate-500"
                                }`}
                              >
                                {pkg.priceSubLabel}
                              </p>
                            )}
                            <p
                              className={`mt-1 text-3xl font-extrabold tracking-tight ${
                                isHighlighted
                                  ? "text-amber-400"
                                  : "text-emerald-900"
                              }`}
                            >
                              {pkg.harga_tampil ?? pkg.priceDisplay}
                            </p>
                          </div>
                        </div>

                        {/* Isi Ringkas Kartu (Jadwal, Maskapai, 2-3 Sorotan Utama) */}
                        <div className="flex flex-1 flex-col p-7 pt-6">
                          <dl className="space-y-3 border-b border-slate-100 pb-5 text-sm">
                            <div className="flex items-center justify-between gap-3">
                              <dt className="inline-flex items-center gap-2 text-slate-500">
                                {pkg.category === "haji" ? (
                                  <Clock
                                    className="h-4 w-4 text-emerald-800 shrink-0"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <CalendarDays
                                    className="h-4 w-4 text-emerald-800 shrink-0"
                                    aria-hidden="true"
                                  />
                                )}
                                {pkg.scheduleOrWaitLabel}
                              </dt>
                              <dd className="font-bold text-slate-900 text-right">
                                {pkg.scheduleOrWaitValue}
                              </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                              <dt className="inline-flex items-center gap-2 text-slate-500">
                                <Plane
                                  className="h-4 w-4 text-emerald-800 shrink-0"
                                  aria-hidden="true"
                                />
                                Maskapai / Jalur
                              </dt>
                              <dd className="font-bold text-slate-900 text-right">
                                {pkg.airline}
                              </dd>
                            </div>
                          </dl>

                          <ul className="mt-5 flex-1 space-y-3 text-sm sm:text-base text-slate-600">
                            {pkg.highlights.slice(0, 3).map((item) => (
                              <li key={item} className="flex items-start gap-2.5">
                                <CheckCircle2
                                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                                  aria-hidden="true"
                                />
                                <span className="leading-snug">{item}</span>
                              </li>
                            ))}
                          </ul>

                          {/* Aksi Kartu: Pilih Paket + Modal Rincian */}
                          <div className="mt-7 space-y-2.5">
                            <MotionButton
                              type="button"
                              onClick={() => onSelectPackage(pkg)}
                              className={`flex min-h-13 w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-base font-extrabold transition-colors cursor-pointer ${
                                isHighlighted
                                  ? "bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-sm"
                                  : "bg-emerald-900 text-white hover:bg-emerald-800"
                              }`}
                            >
                              <span>Pilih Paket Ini</span>
                              <ArrowRight className="h-5 w-5" aria-hidden="true" />
                            </MotionButton>

                            <button
                              type="button"
                              onClick={() => setDetailPkg(pkg)}
                              className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold text-emerald-900 transition-colors hover:bg-emerald-50 cursor-pointer"
                            >
                              <ListChecks
                                className="h-4 w-4 text-amber-600"
                                aria-hidden="true"
                              />
                              <span>Lihat Rincian Paket</span>
                            </button>
                          </div>
                        </div>
                      </motion.article>
                    </StaggerItem>
                  </div>
                );
              })}
            </motion.div>

            {/* Indikator Titik Aktif (Dot Indicator) khusus layar HP */}
            {packages.length > 1 && (
              <div
                className="mt-2 flex items-center justify-center gap-2 md:hidden"
                aria-label="Navigasi kartu paket"
              >
                {packages.map((pkg, idx) => {
                  const isActive = idx === carousel.activeIndex;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => carousel.scrollToIndex(idx)}
                      aria-label={`Lihat ${pkg.name}`}
                      aria-current={isActive ? "true" : undefined}
                      className="flex h-8 items-center justify-center px-1 cursor-pointer"
                    >
                      <span
                        className={`block h-2.5 rounded-full transition-all duration-300 ${
                          isActive
                            ? "w-7 bg-emerald-900"
                            : "w-2.5 bg-slate-300 hover:bg-slate-400"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Native <dialog> Modal "Lihat Rincian Paket" */}
      <dialog
        ref={dialogRef}
        aria-labelledby="pkg-modal-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="mk-dialog w-full"
      >
        {detailPkg && (
          <div className="flex max-h-[86dvh] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-slate-200">
            {/* Header Modal */}
            <div className="flex items-start justify-between gap-4 bg-gradient-to-br from-emerald-950 to-emerald-900 px-6 py-6 text-white sm:px-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-400">
                  Rincian Fasilitas &amp; Program
                </p>
                <h1
                  id="pkg-modal-title"
                  className="mt-1 font-serif text-2xl font-bold text-white"
                >
                  {detailPkg.name}
                </h1>
                <p className="mt-1 text-sm text-emerald-100/90">
                  {detailPkg.priceSubLabel ? `${detailPkg.priceSubLabel}: ` : ""}
                  <strong className="text-amber-300">
                    {detailPkg.harga_tampil ?? detailPkg.priceDisplay}
                  </strong>{" "}
                  &bull; {detailPkg.airline}
                </p>
              </div>

              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Tutup rincian paket"
                autoFocus
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Body Modal Scrollable */}
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6 sm:px-8">
              <div className="grid grid-cols-1 gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {detailPkg.scheduleOrWaitLabel}
                  </p>
                  <p className="mt-0.5 text-base font-bold text-slate-900">
                    {detailPkg.scheduleOrWaitValue}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Maskapai / Jalur
                  </p>
                  <p className="mt-0.5 text-base font-bold text-slate-900">
                    {detailPkg.airline}
                  </p>
                </div>
              </div>

              <div>
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-emerald-900">
                  Fasilitas &amp; Pendampingan Termasuk
                </h2>
                <ul className="mt-3.5 space-y-3 text-sm sm:text-base text-slate-700">
                  {detailPkg.detailedFacilities.map((facility) => (
                    <li key={facility} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed">{facility}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-amber-50/80 p-4 text-sm text-amber-950 ring-1 ring-amber-200/80">
                <div className="flex items-start gap-2.5">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                    aria-hidden="true"
                  />
                  <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed">
                    {detailPkg.packageNotes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Footer Modal */}
            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 bg-slate-50/70 px-6 py-4 sm:flex-row sm:justify-end sm:px-8">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-slate-300 bg-white px-5 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Tutup
              </button>
              <MotionButton
                type="button"
                onClick={() => handleSelectFromModal(detailPkg)}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-900 px-6 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-800 cursor-pointer"
              >
                <span>Pilih Paket Ini &amp; Lanjut ke Form</span>
                <ArrowRight
                  className="h-4 w-4 text-amber-400"
                  aria-hidden="true"
                />
              </MotionButton>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
