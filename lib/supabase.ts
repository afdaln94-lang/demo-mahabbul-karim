import { createClient } from "@supabase/supabase-js";
import type { TravelPackage } from "./mockData";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  "https://qdghqqqcszzoxtwyythc.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type JamaahStatus = "Baru" | "Follow Up" | "DP" | "Lunas" | "Batal";
export type StatusCair = "Pending" | "Cair";

export interface DbPaket {
  id: string;
  nama_paket: string;
  kategori: string;
  harga_tampil: string;
  harga_angka: number;
  jadwal_berangkat: string;
  maskapai: string;
  fasilitas: string[] | null;
  badge: string | null;
  aktif: boolean;
  created_at: string;
}

export interface DbAgen {
  id: string;
  nama_lengkap: string;
  kode_agen: string;
  no_wa: string;
  kecamatan: string | null;
  jumlah_klik: number;
  status: string;
  created_at: string;
}

export interface DbJamaah {
  id: string;
  kode_booking: string;
  nama_lengkap: string;
  no_wa: string;
  asal_wilayah: string;
  paket_id: string | null;
  nama_paket: string;
  agen_id: string | null;
  kode_agen: string | null;
  status: JamaahStatus;
  catatan: string | null;
  created_at: string;
}

export interface DbTransaksiReferral {
  id: string;
  agen_id: string;
  jamaah_id: string;
  nominal_ujrah: number;
  status_cair: StatusCair;
  tanggal_cair: string | null;
  created_at: string;
}

export function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("62")) {
    return "0" + digits.slice(2);
  }
  return digits;
}

export function extractOriginFromNote(catatan: string | null): string {
  if (!catatan) return "—";
  const match = catatan.match(/Asal:\s*([^\n|]+)/i);
  if (match && match[1]) return match[1].trim();
  return catatan.trim();
}

export function mapDbPaketToTravelPackage(row: DbPaket): TravelPackage {
  const isHaji = row.kategori.toLowerCase().includes("haji");
  const facilities = Array.isArray(row.fasilitas)
    ? row.fasilitas.filter(Boolean)
    : [];

  let badgeVariant: "amber" | "emerald" | "slate" = "emerald";
  if (
    row.badge?.toLowerCase().includes("terbatas") ||
    row.nama_paket.toLowerCase().includes("januari")
  ) {
    badgeVariant = "amber";
  } else if (isHaji) {
    badgeVariant = "slate";
  }

  return {
    id: row.id,
    name: row.nama_paket,
    shortName: row.nama_paket,
    category: isHaji ? "haji" : "umrah",
    harga_tampil: row.harga_tampil,
    priceDisplay: row.harga_tampil,
    priceSubLabel: isHaji
      ? "Porsi mulai dari"
      : row.nama_paket.toLowerCase().includes("ramadhan")
      ? "Hubungi Admin / Harga Simulasi"
      : "Mulai dari",
    numericPriceIdr: row.harga_angka > 0 ? row.harga_angka : undefined,
    scheduleOrWaitLabel: isHaji
      ? "Estimasi Masa Tunggu"
      : "Jadwal Keberangkatan",
    scheduleOrWaitValue: row.jadwal_berangkat,
    airline: row.maskapai,
    badge: row.badge || (isHaji ? "Kuota Pemerintah" : "Program Unggulan"),
    badgeVariant,
    highlights:
      facilities.length > 0
        ? facilities.slice(0, 3)
        : [
            "Keberangkatan terbimbing dari Kabupaten Bone",
            "Bimbingan manasik lengkap di Watampone",
            "Pendampingan muthawwif berpengalaman",
          ],
    detailedFacilities:
      facilities.length > 0
        ? facilities
        : [
            "Pendampingan keberangkatan dari kantor Watampone, Kabupaten Bone",
            "Bimbingan manasik tatap muka di Watampone",
            "Pendampingan penuh selama ibadah di Tanah Suci",
          ],
    packageNotes: [
      `Harga tertera: ${row.harga_tampil} (${row.jadwal_berangkat}).`,
      "Pendaftaran & konsultasi langsung tersedia di kantor Jl. Jend. Ahmad Yani No. 18, Watampone atau via WhatsApp Admin SM.",
    ],
    estimatedCommissionIdr: isHaji ? 1500000 : 1000000,
    eligibleForSavingsCalc: !isHaji && row.harga_angka > 0,
  };
}
