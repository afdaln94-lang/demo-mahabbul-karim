"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ExternalLink, MapPin, Quote, Star, Video } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  COMPANY_INFO,
  DEMO_TESTIMONIALS,
  GALLERY_ITEMS,
} from "@/lib/mockData";
import { FadeInSection, StaggerItem } from "./MotionPrimitives";

interface ScrollSnapChangeEvent extends Event {
  snapTargetInline?: Element | null;
}

function useSnapCarousel(itemCount: number, prefersReduced: boolean | null) {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || itemCount <= 1) return;

    const nodes = cardRefs.current.slice(0, itemCount);

    if ("onscrollsnapchange" in HTMLElement.prototype) {
      const onSnapChange = (event: Event) => {
        const target = (event as ScrollSnapChangeEvent).snapTargetInline;
        if (!target) return;
        const idx = nodes.findIndex((el) => el === target);
        if (idx >= 0) setActiveIndex(idx);
      };

      scroller.addEventListener("scrollsnapchange", onSnapChange);
      return () => {
        scroller.removeEventListener("scrollsnapchange", onSnapChange);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        let bestIdx = -1;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            const idx = nodes.findIndex((el) => el === entry.target);
            if (idx >= 0) {
              bestRatio = entry.intersectionRatio;
              bestIdx = idx;
            }
          }
        }
        if (bestIdx >= 0) setActiveIndex(bestIdx);
      },
      {
        root: scroller,
        threshold: [0.55, 0.75],
      }
    );

    nodes.forEach((node) => {
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, [itemCount]);

  function scrollToIndex(index: number) {
    const target = cardRefs.current[index];
    if (!target) return;
    target.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
    setActiveIndex(index);
  }

  return { activeIndex, scrollerRef, cardRefs, scrollToIndex };
}

export function GalleryAndTestimonials() {
  const [nabawiBgFailed, setNabawiBgFailed] = useState(false);
  const prefersReduced = useReducedMotion();

  const galleryCarousel = useSnapCarousel(GALLERY_ITEMS.length, prefersReduced);
  const testimonialCarousel = useSnapCarousel(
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
          <FadeInSection className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-amber-400">
                Dokumentasi Kegiatan Jamaah
              </p>
              <h2 className="mt-2.5 font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white">
                Jejak Kebersamaan Ibadah di Makkah &amp; Madinah
              </h2>
              <p className="mt-3 text-sm sm:text-base md:text-lg leading-relaxed text-emerald-100/90">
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

          <div className="mt-7 md:mt-12">
            {/* Petunjuk geser khusus HP (< 768px) */}
            <div className="mb-3 flex items-center justify-between text-xs font-semibold text-emerald-100/85 md:hidden">
              <span>Geser ke samping untuk dokumentasi lain &rarr;</span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-bold text-amber-300">
                {galleryCarousel.activeIndex + 1} / {GALLERY_ITEMS.length}
              </span>
            </div>

            {/* Mobile: Horizontal Swipe Carousel (w-[78%]) | Desktop: Grid 3 Kolom */}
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
              className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-4 pt-2 px-4 -mx-4 no-scrollbar md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:mx-0 md:px-0 md:pb-0 md:pt-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 rounded-3xl"
            >
              {GALLERY_ITEMS.map((item, idx) => (
                <div
                  key={item.id}
                  ref={(el) => {
                    galleryCarousel.cardRefs.current[idx] = el;
                  }}
                  className="flex w-[78%] shrink-0 snap-center md:w-auto"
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

      {/* Seksi Testimoni Jamaah Minimalis & Ringkas di Mobile */}
      <section className="bg-white py-12 md:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <FadeInSection className="max-w-2xl">
            <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-amber-600">
              Testimoni Jamaah Bone &amp; Perantau
            </p>
            <h2 className="mt-2.5 font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
              Cerita Ketenangan Beribadah dari Keluarga di Bone
            </h2>
            <p className="mt-2.5 text-xs sm:text-sm text-slate-500">
              Ilustrasi testimoni contoh untuk presentasi demo — siap diperbarui
              dengan kutipan asli jamaah di{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">
                lib/mockData.ts
              </code>
              .
            </p>
          </FadeInSection>

          <div className="mt-7 md:mt-12">
            {/* Petunjuk geser khusus HP (< 768px) */}
            <div className="mb-3 flex items-center justify-between text-xs font-semibold text-emerald-900/80 md:hidden">
              <span>Geser ke samping untuk testimoni lain &rarr;</span>
              <span className="rounded-full bg-emerald-100/80 px-2.5 py-0.5 font-bold text-emerald-900">
                {testimonialCarousel.activeIndex + 1} / {DEMO_TESTIMONIALS.length}
              </span>
            </div>

            {/* Mobile: Horizontal Swipe Carousel (w-[85%]) | Desktop: Grid 3 Kolom */}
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
              className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 pt-2 px-4 -mx-4 no-scrollbar md:grid md:grid-cols-3 md:gap-7 md:overflow-visible md:mx-0 md:px-0 md:pb-0 md:pt-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500 rounded-3xl"
            >
              {DEMO_TESTIMONIALS.map((item, idx) => (
                <div
                  key={item.id}
                  ref={(el) => {
                    testimonialCarousel.cardRefs.current[idx] = el;
                  }}
                  className="flex w-[85%] shrink-0 snap-center md:w-auto"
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
