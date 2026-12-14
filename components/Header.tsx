"use client";

import Link from "next/link";
import { Menu, ShieldCheck, Users, X } from "lucide-react";
import { useEffect, useState } from "react";
import { COMPANY_INFO } from "@/lib/mockData";
import { BrandLogo } from "./BrandLogo";
import { MotionButton } from "./MotionPrimitives";

interface HeaderProps {
  onNavigateForm?: () => void;
  transparentAtTop?: boolean;
}

const NAV_LINKS = [
  { href: "#alur-keberangkatan", label: "Alur Bone" },
  { href: "#paket-unggulan", label: "Paket" },
  { href: "#kalkulator-tabungan", label: "Kalkulator" },
  { href: "#testimoni", label: "Dokumentasi" },
  { href: "#daftar-seat", label: "Daftar WA" },
];

export function Header({
  onNavigateForm,
  transparentAtTop = true,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const useDarkNavText = !transparentAtTop || isScrolled || mobileMenuOpen;

  return (
    <header className="fixed inset-x-0 top-0 z-40 w-full transition-all duration-300">
      {/* Strip tipis demo di paling atas — selalu 1 baris rapi di HP */}
      <div className="bg-slate-950/95 text-amber-300/95 border-b border-amber-500/20 px-3 py-1.5 text-center text-[11px] sm:text-xs font-medium tracking-wide">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-1.5 truncate">
          <ShieldCheck
            className="h-3.5 w-3.5 shrink-0 text-amber-400"
            aria-hidden="true"
          />
          <span className="truncate sm:hidden">
            Prototipe Simulasi &bull; PT Safar Mulia Nusantara
          </span>
          <span className="hidden truncate sm:inline">
            {COMPANY_INFO.demoBannerText}
          </span>
        </div>
      </div>

      {/* Navbar: Transparan di atas Hero -> Kaca Buram (Glassmorphism) saat digulir */}
      <div
        className={`transition-all duration-300 ${
          useDarkNavText
            ? "bg-white/85 backdrop-blur-xl border-b border-slate-200/75 shadow-[0_8px_30px_rgb(15,23,42,0.06)]"
            : "bg-gradient-to-b from-emerald-950/55 to-transparent border-b border-white/10"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <BrandLogo variant={useDarkNavText ? "light" : "dark"} href="/" />

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigasi utama"
            className="hidden lg:flex items-center gap-1"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold transition-colors ${
                  useDarkNavText
                    ? "text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
                    : "text-white/90 hover:bg-white/10 hover:text-amber-300"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden sm:flex shrink-0 items-center gap-2.5">
            <Link
              href="/agen"
              className={`inline-flex min-h-11 shrink-0 whitespace-nowrap items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                useDarkNavText
                  ? "border border-emerald-900/15 bg-emerald-50/80 text-emerald-900 hover:bg-emerald-100/80"
                  : "border border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20"
              }`}
            >
              <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Portal Agen</span>
            </Link>
            <MotionButton
              type="button"
              onClick={onNavigateForm}
              className={`inline-flex min-h-11 shrink-0 whitespace-nowrap items-center justify-center rounded-full px-5 py-2 text-sm font-bold shadow-sm transition-colors cursor-pointer ${
                useDarkNavText
                  ? "bg-emerald-900 text-white hover:bg-emerald-800"
                  : "bg-amber-500 text-slate-950 hover:bg-amber-400"
              }`}
            >
              Amankan Seat
            </MotionButton>
          </div>

          {/* Mobile Controls */}
          <div className="flex sm:hidden shrink-0 items-center gap-2">
            <Link
              href="/agen"
              className={`inline-flex min-h-11 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-colors ${
                useDarkNavText
                  ? "border border-emerald-900/15 bg-emerald-50 text-emerald-900"
                  : "border border-white/25 bg-white/15 text-white backdrop-blur-md"
              }`}
            >
              <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Agen</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={
                mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
              }
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors ${
                useDarkNavText
                  ? "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                  : "border-white/25 bg-white/10 text-white backdrop-blur-md hover:bg-white/20"
              }`}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navigasi seluler"
            className="border-t border-slate-200/80 bg-white/95 px-4 pb-5 pt-2 backdrop-blur-xl sm:hidden"
          >
            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-12 items-center rounded-2xl px-4 text-base font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-900"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigateForm?.();
                  }}
                  className="flex min-h-12 w-full items-center justify-center rounded-full bg-emerald-900 px-5 text-base font-bold text-white shadow-sm"
                >
                  Amankan Seat via WhatsApp
                </button>
              </li>
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
