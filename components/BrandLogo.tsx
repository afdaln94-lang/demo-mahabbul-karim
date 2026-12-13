"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

interface BrandLogoProps {
  variant?: "light" | "dark";
  href?: string;
}

/**
 * Komponen Logo MK Tour & Travel (PT Mahabbul Karim).
 * Otomatis menampilkan `/images/logo-mk.png` jika file tersedia di folder `public/images/`,
 * dan jatuh kembali (fallback) secara mulus ke monogram teks "MK" bila gambar belum dimasukkan.
 */
export function BrandLogo({ variant = "light", href = "/" }: BrandLogoProps) {
  const [logoImgError, setLogoImgError] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const isDarkSurface = variant === "dark";

  // Tangkap kasus 404 yang terjadi sebelum hidrasi React selesai (SSR)
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setLogoImgError(true);
    }
  }, []);

  return (
    <Link
      href={href}
      className="group inline-flex min-w-0 items-center gap-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
      aria-label="PT Mahabbul Karim — MK Tour & Travel, kembali ke beranda"
    >
      {/* Slot gambar resmi /images/logo-mk.png dengan fallback monogram MK */}
      <div
        className={`relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border transition-transform duration-300 group-hover:scale-[1.03] ${
          isDarkSurface
            ? "bg-slate-950/90 border-amber-400/60 shadow-sm"
            : "bg-slate-900 border-amber-500/80 shadow-sm"
        }`}
      >
        {!logoImgError ? (
          <img
            ref={imgRef}
            src="/images/logo-mk.png"
            alt="Logo PT Mahabbul Karim - MK Tour & Travel"
            className="h-full w-full object-contain p-1"
            onError={() => setLogoImgError(true)}
          />
        ) : (
          <span className="font-serif text-lg font-bold tracking-tight text-amber-400 leading-none select-none">
            MK
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-col">
        <span
          className={`truncate text-base sm:text-lg font-extrabold tracking-tight leading-tight transition-colors duration-300 ${
            isDarkSurface ? "text-white" : "text-slate-900"
          }`}
        >
          MK Tour <span className="text-amber-500">&amp;</span> Travel
        </span>
        <span
          className={`truncate text-xs font-medium leading-tight transition-colors duration-300 ${
            isDarkSurface ? "text-emerald-200/90" : "text-emerald-900/85"
          }`}
        >
          PT Mahabbul Karim &bull; Bone
        </span>
      </div>
    </Link>
  );
}
