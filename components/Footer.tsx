import Link from "next/link";
import {
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Users,
  Video,
} from "lucide-react";
import { COMPANY_INFO } from "@/lib/mockData";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-amber-500/30">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Identitas Brand */}
          <div className="md:col-span-5 space-y-5">
            <BrandLogo variant="dark" href="/" />
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              {COMPANY_INFO.legalName} ({COMPANY_INFO.brandName}) melayani
              pendaftaran Umrah dan Porsi Haji Khusus bagi masyarakat Kabupaten
              Bone, Sulawesi Selatan, serta keluarga perantau dengan
              pendampingan ramah dan amanah.
            </p>
            <div className="pt-1">
              <Link
                href="/agen"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-amber-400/40 bg-emerald-950/80 px-5 py-2.5 text-sm font-bold text-amber-300 transition-colors hover:bg-emerald-900"
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>Masuk ke Portal Mitra / Agen (/agen)</span>
              </Link>
            </div>
          </div>

          {/* Alamat & Jam Operasional */}
          <div className="md:col-span-4 space-y-4">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-amber-400">
              Kantor Pusat Bone
            </h2>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-amber-400/90"
                  aria-hidden="true"
                />
                <span className="leading-relaxed text-slate-200">
                  {COMPANY_INFO.address}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-5 w-5 shrink-0 text-amber-400/90"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-white">Jam Operasional:</strong>{" "}
                  {COMPANY_INFO.operatingHours}
                </span>
              </li>
            </ul>
          </div>

          {/* Kontak Resmi */}
          <div className="md:col-span-3 space-y-4">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-amber-400">
              Kontak Simulasi SM
            </h2>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={COMPANY_INFO.officePhoneHref}
                  className="inline-flex min-h-11 items-center gap-3 text-slate-200 transition-colors hover:text-amber-300"
                >
                  <Phone
                    className="h-4 w-4 text-amber-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Telepon Kantor: {COMPANY_INFO.officePhone}</span>
                </a>
              </li>
              <li className="flex items-center gap-3 text-slate-200">
                <MessageCircle
                  className="h-4 w-4 text-emerald-400 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  WhatsApp Admin SM:{" "}
                  <strong className="text-white">
                    {COMPANY_INFO.liveAdminWhatsappDisplay}
                  </strong>
                </span>
              </li>
              <li>
                <a
                  href={COMPANY_INFO.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-3 text-slate-200 transition-colors hover:text-amber-300"
                >
                  <Video
                    className="h-4 w-4 text-amber-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>TikTok: {COMPANY_INFO.tiktokHandle}</span>
                  <ExternalLink
                    className="h-3.5 w-3.5 text-slate-500"
                    aria-hidden="true"
                  />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {COMPANY_INFO.legalName} (
            {COMPANY_INFO.brandName}). Versi Prototipe Presentasi (Mode Demo).
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#paket-unggulan" className="hover:text-amber-300">
              Daftar Paket
            </a>
            <a href="#kalkulator-tabungan" className="hover:text-amber-300">
              Kalkulator Umrah
            </a>
            <Link
              href="/agen"
              className="font-semibold text-amber-400 hover:text-amber-300"
            >
              Portal Agen (/agen)
            </Link>
            <Link
              href="/admin"
              className="text-slate-400 transition-colors hover:text-amber-300"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
