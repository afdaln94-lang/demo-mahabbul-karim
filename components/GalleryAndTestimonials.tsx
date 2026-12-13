"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ExternalLink, MapPin, Quote, Star, Video } from "lucide-react";
import { useState } from "react";
import {
  COMPANY_INFO,
  DEMO_TESTIMONIALS,
  GALLERY_ITEMS,
} from "@/lib/mockData";
import {
  FadeInSection,
  StaggerContainer,
  StaggerItem,
} from "./MotionPrimitives";

export function GalleryAndTestimonials() {
  const [nabawiBgFailed, setNabawiBgFailed] = useState(false);
  const prefersReduced = useReducedMotion();

  return (
    <div id="testimoni">
      {/* Seksi Dokumentasi Jamaah dengan Sentuhan Background Halus Masjid Nabawi (/images/bg-nabawi.jpg) */}
      <section className="relative overflow-hidden bg-emerald-950 py-20 sm:py-28 text-white">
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
          {/* Dark subtle overlay agar teks & kartu kaca terasa tenang dan sangat kontras */}
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/88 via-emerald-950/78 to-emerald-950/92" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <FadeInSection className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-amber-400">
                Dokumentasi Kegiatan Jamaah
              </p>
              <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Jejak Kebersamaan Ibadah di Makkah &amp; Madinah
              </h2>
              <p className="mt-4 text-base leading-relaxed text-emerald-100/90 sm:text-lg">
                Saksikan liputan perjalanan nyata jamaah PT Mahabbul Karim secara
                berkala di akun TikTok resmi kami.
              </p>
            </div>

            <a
              href={COMPANY_INFO.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-md transition-colors hover:bg-amber-400"
            >
              <Video className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Buka TikTok {COMPANY_INFO.tiktokHandle}</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </FadeInSection>

          <StaggerContainer className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {GALLERY_ITEMS.map((item, idx) => (
              <StaggerItem key={item.id} className="flex">
                <motion.article
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="flex w-full flex-col justify-between rounded-3xl border border-white/15 bg-slate-950/45 p-7 backdrop-blur-xl shadow-[0_14px_35px_rgba(2,28,22,0.3)]"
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

                    <p className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.location}
                    </p>
                    <h3 className="mt-1.5 font-serif text-2xl font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-emerald-100/85">
                      {item.caption}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-4">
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
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Seksi Testimoni Jamaah Minimalis & Lega */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <FadeInSection className="max-w-2xl">
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-amber-600">
              Testimoni Jamaah Bone &amp; Perantau
            </p>
            <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Cerita Ketenangan Beribadah dari Keluarga di Bone
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              Ilustrasi testimoni contoh untuk presentasi demo — siap diperbarui
              dengan kutipan asli jamaah di{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">
                lib/mockData.ts
              </code>
              .
            </p>
          </FadeInSection>

          <StaggerContainer className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-3">
            {DEMO_TESTIMONIALS.map((item) => (
              <StaggerItem key={item.id} className="flex">
                <motion.article
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="flex w-full flex-col justify-between rounded-3xl bg-slate-50/75 p-7 ring-1 ring-slate-200/70 shadow-[0_8px_28px_rgba(15,23,42,0.03)]"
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
                      className="mt-5 h-6 w-6 text-emerald-900/20"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-base leading-relaxed text-slate-700">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>

                  <div className="mt-7 border-t border-slate-200/70 pt-4">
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
            ))}
          </StaggerContainer>
        </div>
      </section>
    </div>
  );
}
