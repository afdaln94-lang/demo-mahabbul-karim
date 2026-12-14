"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  Quote,
  Star,
  Video,
} from "lucide-react";
import { useState } from "react";
import {
  COMPANY_INFO,
  DEMO_TESTIMONIALS,
  GALLERY_ITEMS,
} from "@/lib/mockData";
import { useHorizontalCarousel } from "@/lib/useHorizontalCarousel";
import { FadeInSection, StaggerItem } from "./MotionPrimitives";

export function GalleryAndTestimonials() {
  const [nabawiBgFailed, setNabawiBgFailed] = useState(false);
  const prefersReduced = useReducedMotion();

  const galleryCarousel = useHorizontalCarousel(
    GALLERY_ITEMS.length,
    prefersReduced
  );
  const testimonialCarousel = useHorizontalCarousel(
    DEMO_TESTIMONIALS.length,
    prefersReduced
  );

  return (
    <div id="testimoni">
      {/* Seksi Dokumentasi Jamaah dengan Background Halus Masjid Nabawi (/images/bg-nabawi.jpg) */}
      <section className="relative overflow-hidden bg-emerald-950 py-12 md:py-24 text-white">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {!nabawiBgFailed ? (
            <img
              src="/images/bg-nabawi.jpg"
              alt=""
              onError={() => setNabawiBgFailed(true)}
              className="h-full w-full object-cover object-center opacity-55"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/88 via-emerald-950/78 to-emerald-950/92" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <FadeInSection className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-amber-400">
                Dokumentasi Kegiatan Jamaah
              </p>
              <h2 className="mt-2.5 font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white">
                Jejak Kebersamaan Ibadah di Makkah &amp; Madinah
              </h2>
              <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-emerald-100/90">
                Saksikan liputan perjalanan jamaah PT Safar Mulia Nusantara
                secara berkala di akun media sosial simulasi kami.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 md:shrink-0">
              <a
                href={COMPANY_INFO.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-amber-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-md transition-colors hover:bg-amber-400"
              >
                <Video className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>TikTok {COMPANY_INFO.tiktokHandle}</span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              {/* Tombol Panah Kiri-Kanan Desktop */}
              <div className="hidden md:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => galleryCarousel.scrollByCard("prev")}
                  disabled={!galleryCarousel.canScrollPrev}
                  aria-label="Geser galeri dokumentasi ke kiri"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20 disabled:opacity-35 disabled:hover:bg-white/10 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => galleryCarousel.scrollByCard("next")}
                  disabled={!galleryCarousel.canScrollNext}
                  aria-label="Geser galeri dokumentasi ke kanan"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20 disabled:opacity-35 disabled:hover:bg-white/10 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </FadeInSection>

          <div className="mt-7 md:mt-12">
            {/* Petunjuk geser khusus HP (< 768px) */}
            <div className="mb-3 flex items-center justify-between text-xs font-semibold text-emerald-100/85 md:hidden">
              <span>Geser ke samping untuk dokumentasi lain &rarr;</span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-bold text-amber-300">
                {galleryCarousel.activeIndex + 1} / {GALLERY_ITEMS.length}
              </span>
            </div>

            {/* Carousel Aktif di HP (w-[80%]) & Desktop (3 kartu sejajar md:w-[calc(33.333%-16px)]) */}
            <motion.div
              ref={galleryCarousel.scrollerRef}
              tabIndex={0}
              role="region"
              aria-label="Galeri Dokumentasi Kegiatan Jamaah"
              initial={prefersReduced ? false : "hidden"}
              whileInView={prefersReduced ? undefined : "visible"}
              viewport={{ once: true, amount: 0.15 }}
              variants={
                prefersReduced
                  ? undefined
                  : {
                      hidden: {},
                      visible: {
                        transition: { staggerChildren: 0.1 },
                      },
                    }
              }
              className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth gap-3.5 md:gap-6 pb-4 pt-2 px-4 -mx-4 md:mx-0 md:px-0 no-scrollbar focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 rounded-3xl"
            >
              {GALLERY_ITEMS.map((item, idx) => (
                <div
                  key={item.id}
                  ref={(el) => {
                    galleryCarousel.cardRefs.current[idx] = el;
                  }}
                  className="flex w-[80%] shrink-0 snap-center md:w-[calc(33.333%-16px)] md:snap-start"
                >
                  <StaggerItem className="flex w-full">
                    <motion.article
                      whileHover={prefersReduced ? undefined : { y: -4 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className="flex w-full flex-col justify-between rounded-3xl border border-white/15 bg-slate-950/45 p-5 md:p-7 backdrop-blur-xl shadow-[0_14px_35px_rgba(2,28,22,0.3)]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300">
                            <Video className="h-3.5 w-3.5" aria-hidden="true" />
                            Highlight 0{idx + 1}
                          </span>
                          <span className="text-xs font-medium text-emerald-200/80">
                            {COMPANY_INFO.tiktokHandle}
                          </span>
                        </div>

                        <p className="mt-4 md:mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          {item.location}
                        </p>
                        <h3 className="mt-1 font-serif text-xl md:text-2xl font-bold text-white">
                          {item.title}
                        </h3>
                        <p className="mt-2.5 text-sm md:text-base leading-relaxed text-emerald-100/85">
                          {item.caption}
                        </p>
                      </div>

                      <div className="mt-5 md:mt-6 border-t border-white/10 pt-3.5 md:pt-4">
                        <a
                          href={item.tiktokUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-amber-300 transition-colors hover:text-amber-200"
                        >
                          <span>Tonton di TikTok</span>
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                      </div>
                    </motion.article>
                  </StaggerItem>
                </div>
              ))}
            </motion.div>

            {/* Dot Indicator khusus HP */}
            <div
              className="mt-2 flex items-center justify-center gap-2 md:hidden"
              aria-label="Navigasi galeri dokumentasi"
            >
              {GALLERY_ITEMS.map((item, idx) => {
                const isActive = idx === galleryCarousel.activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => galleryCarousel.scrollToIndex(idx)}
                    aria-label={`Lihat dokumentasi ${item.title}`}
                    aria-current={isActive ? "true" : undefined}
                    className="flex h-8 items-center justify-center px-1 cursor-pointer"
                  >
                    <span
                      className={`block h-2.5 rounded-full transition-all duration-300 ${
                        isActive
                          ? "w-7 bg-amber-400"
                          : "w-2.5 bg-white/30 hover:bg-white/50"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Seksi Testimoni Jamaah Minimalis */}
      <section className="bg-white py-12 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <FadeInSection className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-amber-600">
                Testimoni Jamaah Bone &amp; Perantau
              </p>
              <h2 className="mt-2.5 font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
                Cerita Ketenangan Beribadah dari Keluarga di Bone
              </h2>
              <p className="mt-2.5 text-xs sm:text-sm text-slate-500">
                Ilustrasi testimoni contoh untuk presentasi demo — siap
                diperbarui dengan kutipan asli jamaah di{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">
                  lib/mockData.ts
                </code>
                .
              </p>
            </div>

            {/* Tombol Panah Kiri-Kanan Desktop */}
            <div className="hidden md:flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => testimonialCarousel.scrollByCard("prev")}
                disabled={!testimonialCarousel.canScrollPrev}
                aria-label="Geser testimoni ke kiri"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 shadow-xs transition-all hover:border-emerald-800 hover:bg-emerald-50 hover:text-emerald-900 disabled:opacity-35 disabled:hover:border-slate-300 disabled:hover:bg-white disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => testimonialCarousel.scrollByCard("next")}
                disabled={!testimonialCarousel.canScrollNext}
                aria-label="Geser testimoni ke kanan"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 shadow-xs transition-all hover:border-emerald-800 hover:bg-emerald-50 hover:text-emerald-900 disabled:opacity-35 disabled:hover:border-slate-300 disabled:hover:bg-white disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </FadeInSection>

          <div className="mt-7 md:mt-12">
            {/* Petunjuk geser khusus HP (< 768px) */}
            <div className="mb-3 flex items-center justify-between text-xs font-semibold text-emerald-900/80 md:hidden">
              <span>Geser ke samping untuk testimoni lain &rarr;</span>
              <span className="rounded-full bg-emerald-100/80 px-2.5 py-0.5 font-bold text-emerald-900">
                {testimonialCarousel.activeIndex + 1} /{" "}
                {DEMO_TESTIMONIALS.length}
              </span>
            </div>

            {/* Carousel Aktif di HP (w-[85%]) & Desktop (3 kartu sejajar md:w-[calc(33.333%-16px)]) */}
            <motion.div
              ref={testimonialCarousel.scrollerRef}
              tabIndex={0}
              role="region"
              aria-label="Testimoni Jamaah Bone dan Perantau"
              initial={prefersReduced ? false : "hidden"}
              whileInView={prefersReduced ? undefined : "visible"}
              viewport={{ once: true, amount: 0.15 }}
              variants={
                prefersReduced
                  ? undefined
                  : {
                      hidden: {},
                      visible: {
                        transition: { staggerChildren: 0.1 },
                      },
                    }
              }
              className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth gap-4 md:gap-6 pb-4 pt-2 px-4 -mx-4 md:mx-0 md:px-0 no-scrollbar focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500 rounded-3xl"
            >
              {DEMO_TESTIMONIALS.map((item, idx) => (
                <div
                  key={item.id}
                  ref={(el) => {
                    testimonialCarousel.cardRefs.current[idx] = el;
                  }}
                  className="flex w-[85%] shrink-0 snap-center md:w-[calc(33.333%-16px)] md:snap-start"
                >
                  <StaggerItem className="flex w-full">
                    <motion.article
                      whileHover={prefersReduced ? undefined : { y: -4 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className="flex w-full flex-col justify-between rounded-3xl bg-slate-50/75 p-6 md:p-7 ring-1 ring-slate-200/70 shadow-[0_8px_28px_rgba(15,23,42,0.03)]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div
                            className="flex items-center gap-0.5 text-amber-500"
                            aria-label={`Rating ${item.rating} dari 5 bintang`}
                          >
                            {Array.from({ length: item.rating }).map((_, i) => (
                              <Star
                                key={i}
                                className="h-4 w-4 fill-amber-400 text-amber-500"
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                          <span className="rounded-full bg-amber-100/90 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                            Contoh Testimoni Demo
                          </span>
                        </div>

                        <Quote
                          className="mt-4 md:mt-5 h-6 w-6 text-emerald-900/20"
                          aria-hidden="true"
                        />
                        <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-700">
                          &ldquo;{item.quote}&rdquo;
                        </p>
                      </div>

                      <div className="mt-5 md:mt-7 border-t border-slate-200/70 pt-4">
                        <p className="text-base font-bold text-slate-900">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-emerald-800">
                          {item.origin}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.packageTaken}
                        </p>
                      </div>
                    </motion.article>
                  </StaggerItem>
                </div>
              ))}
            </motion.div>

            {/* Dot Indicator khusus HP */}
            <div
              className="mt-2 flex items-center justify-center gap-2 md:hidden"
              aria-label="Navigasi testimoni jamaah"
            >
              {DEMO_TESTIMONIALS.map((item, idx) => {
                const isActive = idx === testimonialCarousel.activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => testimonialCarousel.scrollToIndex(idx)}
                    aria-label={`Lihat testimoni ${item.name}`}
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
          </div>
        </div>
      </section>
    </div>
  );
}
