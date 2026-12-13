export interface TravelPackage {
  id: string;
  name: string;
  shortName: string;
  category: "umrah" | "haji";
  harga_tampil?: string;
  priceDisplay: string;
  priceSubLabel?: string;
  numericPriceIdr?: number;
  scheduleOrWaitLabel: string;
  scheduleOrWaitValue: string;
  airline: string;
  badge?: string;
  badgeVariant?: "amber" | "emerald" | "slate";
  /** 2-3 sorotan ringkas untuk tampilan depan kartu minimalis */
  highlights: string[];
  /** Rincian fasilitas & keterangan lengkap untuk modal "Lihat Rincian Paket" */
  detailedFacilities: string[];
  /** Catatan persiapan / ketentuan tambahan untuk modal rincian */
  packageNotes: string[];
  estimatedCommissionIdr: number;
  eligibleForSavingsCalc?: boolean;
}

export interface DepartureStep {
  stepNumber: number;
  title: string;
  location: string;
  description: string;
  iconKey: "office" | "manasik" | "airport" | "kaaba";
}

export interface GalleryItem {
  id: string;
  title: string;
  location: string;
  caption: string;
  tiktokUrl: string;
  accentTheme: "makkah" | "raodah" | "umrah";
}

export interface DemoTestimonial {
  id: string;
  name: string;
  origin: string;
  packageTaken: string;
  quote: string;
  rating: number;
}

export interface DemoAgentProfile {
  code: string;
  name: string;
  roleTitle: string;
  area: string;
  phoneDisplay: string;
  initialClicks: number;
}

export interface LeadRecord {
  id: string;
  bookingCode: string;
  fullName: string;
  whatsapp: string;
  origin: string;
  packageId: string;
  packageName: string;
  referralCode: string;
  referralAgentName: string;
  createdAt: string;
  status: "Baru (Form Demo)" | "Follow-up WA" | "Menunggu DP" | "Terdaftar";
  estimatedCommissionIdr: number;
  isFromLocalDemo?: boolean;
}

export const COMPANY_INFO = {
  legalName: "PT Mahabbul Karim",
  brandName: "MK Tour & Travel",
  tagline: "Biro Perjalanan Umrah & Haji Khusus Kabupaten Bone",
  demoBannerText:
    "Prototipe Demo — Website & Sistem Kemitraan Digital PT Mahabbul Karim",
  address:
    "Jl. Majang No.2, Macege, Kec. Tanete Riattang Bar., Kabupaten Bone, Sulawesi Selatan 92732",
  officePhone: "(0481) 23488",
  officePhoneHref: "tel:+6248123488",
  liveAdminWhatsappDisplay: "0851-8264-1571",
  liveAdminWhatsappNumber: "6285182641571",
  /**
   * Nomor WhatsApp tujuan redirect (wa.me) khusus MODE DEMO / presentasi
   * agar uji coba tidak mengganggu nomor operasional kantor sebelum go-live.
   * Gunakan liveAdminWhatsappNumber saat sudah live.
   */
  demoTesterWhatsappNumber: "6285352725705",
  tiktokHandle: "@mahabbulkarim",
  tiktokUrl: "https://www.tiktok.com/@mahabbulkarim",
  operatingHours: "Senin–Sabtu, mulai 08.00 WITA",
  googleRating: "4,7/5",
  googleReviewsCount: 26,
  tiktokFollowersLabel: "2.600+",
};

export const TRUST_BADGES = [
  {
    id: "google-rating",
    label: "Rating 4,7/5 (26 Ulasan Google)",
    subtext: "Dinilai ramah & amanah oleh jamaah",
    iconKey: "star" as const,
  },
  {
    id: "tiktok-community",
    label: "2.600+ Pengikut TikTok @mahabbulkarim",
    subtext: "Dokumentasi ibadah rutin & transparan",
    iconKey: "video" as const,
  },
  {
    id: "ppiu-license",
    label: "Izin Resmi PPIU Kemenag (Verifikasi Siskopatuh)",
    subtext: "Placeholder verifikasi legalitas resmi Kemenag",
    iconKey: "shield" as const,
  },
];

export const DEPARTURE_STEPS: DepartureStep[] = [
  {
    stepNumber: 1,
    title: "Pendaftaran & Konsultasi",
    location: "Kantor Jl. Majang No.2, Macege",
    description:
      "Daftar langsung di kantor pusat Watampone atau melalui WhatsApp. Tim admin membantu kelengkapan paspor dan berkas dengan sabar.",
    iconKey: "office",
  },
  {
    stepNumber: 2,
    title: "Bimbingan Manasik di Watampone",
    location: "Kabupaten Bone",
    description:
      "Pembekalan tata cara ibadah, doa-doa, dan persiapan fisik bagi jamaah dan keluarga agar siap beribadah dengan tenang.",
    iconKey: "manasik",
  },
  {
    stepNumber: 3,
    title: "Titik Kumpul Menuju Bandara",
    location: "Bone → Bandara Sultan Hasanuddin Makassar",
    description:
      "Rombongan jamaah Bone diberangkatkan terkoordinasi menuju Bandara Internasional Sultan Hasanuddin Makassar dengan pendampingan tim.",
    iconKey: "airport",
  },
  {
    stepNumber: 4,
    title: "Ibadah Khusyuk di Tanah Suci",
    location: "Madinah Al-Munawwarah & Makkah Al-Mukarramah",
    description:
      "Menunaikan rangkaian ibadah Umrah, Ziarah Raodah, dan Ziarah Makkah didampingi muthawwif berpengalaman hingga kembali ke Bone.",
    iconKey: "kaaba",
  },
];

export const PACKAGES: TravelPackage[] = [
  {
    id: "umrah-januari-2027",
    name: "Paket Umrah Januari 2027",
    shortName: "Umrah Januari 2027",
    category: "umrah",
    priceDisplay: "Rp 36.900.000",
    priceSubLabel: "Mulai dari",
    numericPriceIdr: 36900000,
    scheduleOrWaitLabel: "Jadwal Keberangkatan",
    scheduleOrWaitValue: "12 Januari 2027",
    airline: "Lion Air",
    badge: "Seat Terbatas",
    badgeVariant: "amber",
    highlights: [
      "Keberangkatan terkoordinasi dari Kabupaten Bone ke Makassar",
      "Bimbingan manasik lengkap di Watampone sebelum berangkat",
      "Pendampingan muthawwif berpengalaman selama di Tanah Suci",
    ],
    detailedFacilities: [
      "Tiket pesawat pulang-pergi Lion Air dari Bandara Sultan Hasanuddin Makassar",
      "Akomodasi hotel nyaman di Madinah & Makkah sesuai standar paket",
      "Makan 3x sehari menu Nusantara yang akrab di lidah jamaah Sulawesi Selatan",
      "Bimbingan manasik tatap muka di Watampone + pendampingan muthawwif selama ibadah",
      "Program ziarah lengkap: Ziarah Raodah Madinah, Ziarah Makkah, & Pelaksanaan Umrah",
      "Perlengkapan umrah eksklusif MK Tour & Travel & bantuan pengurusan berkas paspor/visa",
    ],
    packageNotes: [
      "Harga mulai Rp 36.900.000 (jadwal keberangkatan 12 Januari 2027, seat terbatas).",
      "Titik kumpul rombongan dari Kabupaten Bone dikoordinasikan langsung oleh tim kantor Macege.",
      "Informasi detail kamar (Quad/Triple/Double) dan syarat DP dapat dikonfirmasi via Admin MK.",
    ],
    estimatedCommissionIdr: 1500000,
    eligibleForSavingsCalc: true,
  },
  {
    id: "umrah-ramadhan",
    name: "Paket Umrah Ramadhan",
    shortName: "Umrah Ramadhan",
    category: "umrah",
    priceDisplay: "Hubungi Admin",
    priceSubLabel: "Harga Simulasi Rp 42.500.000",
    numericPriceIdr: 42500000,
    scheduleOrWaitLabel: "Musim Keberangkatan",
    scheduleOrWaitValue: "Bulan Suci Ramadhan",
    airline: "Garuda Indonesia",
    badge: "Program Favorit",
    badgeVariant: "emerald",
    highlights: [
      "Maskapai nasional Garuda Indonesia yang nyaman untuk lansia",
      "Suasana ibadah puasa & tarawih langsung di Tanah Suci",
      "Pendampingan penuh untuk jamaah Bone & keluarga perantau",
    ],
    detailedFacilities: [
      "Penerbangan nyaman menggunakan maskapai Garuda Indonesia",
      "Menu sahur & berbuka puasa terjaga selama di Madinah dan Makkah",
      "Pendampingan khusus bagi jamaah usia 45–65+ tahun sejak dari Bone",
      "Bimbingan manasik persiapan ibadah Ramadhan di Watampone",
      "Program ziarah kota Madinah, Raodah, dan situs bersejarah Makkah",
      "Konsultasi pilihan tanggal keberangkatan awal/pertengahan/akhir Ramadhan",
    ],
    packageNotes: [
      "Harga simulasi demo Rp 42.500.000 — silakan hubungi Admin MK untuk penawaran resmi sesuai musim.",
      "Tersedia opsi pendaftaran keluarga sekaligus dari Bone maupun perantau luar kota.",
    ],
    estimatedCommissionIdr: 1750000,
    eligibleForSavingsCalc: true,
  },
  {
    id: "haji-khusus-kuota-pemerintah",
    name: "Porsi Haji Khusus (Kuota Pemerintah)",
    shortName: "Porsi Haji Khusus",
    category: "haji",
    priceDisplay: "$4.200",
    priceSubLabel: "Porsi mulai dari",
    scheduleOrWaitLabel: "Estimasi Masa Tunggu",
    scheduleOrWaitValue: "4 s.d. 9 Tahun",
    airline: "Kuota Resmi Pemerintah",
    badge: "Porsi Resmi",
    badgeVariant: "slate",
    highlights: [
      "Nomor porsi resmi kuota Haji Khusus pemerintah",
      "Estimasi masa tunggu jauh lebih singkat (4 s.d. 9 tahun)",
      "Pendampingan setoran awal & administrasi di kantor Macege",
    ],
    detailedFacilities: [
      "Pendaftaran resmi nomor porsi Haji Khusus kuota Pemerintah Republik Indonesia",
      "Pendampingan lengkap pembukaan rekening & setoran awal BPIH Khusus",
      "Konsultasi transparan estimasi jadwal keberangkatan (4 s.d. 9 tahun)",
      "Bimbingan manasik intensif menjelang tahun keberangkatan di Watampone",
      "Fasilitas akomodasi & layanan Haji Khusus yang lebih nyaman dan dekat area ibadah",
    ],
    packageNotes: [
      "Porsi awal mulai $4.200 (mengikuti ketentuan kurs dan regulasi resmi saat pendaftaran).",
      "Calon jamaah dapat berkonsultasi langsung di kantor Jl. Majang No.2 Macege atau via WhatsApp.",
    ],
    estimatedCommissionIdr: 2500000,
    eligibleForSavingsCalc: false,
  },
];

export const SAVINGS_CALCULATOR_CONFIG = {
  defaultPackageId: "umrah-januari-2027",
  minMonthlyIdr: 500000,
  maxMonthlyIdr: 5000000,
  stepIdr: 100000,
  defaultMonthlyIdr: 2000000,
  quickPresets: [1000000, 2000000, 3000000, 5000000],
};

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "ziarah-makkah",
    title: "Ziarah Makkah",
    location: "Makkah Al-Mukarramah",
    caption:
      "Dokumentasi ziarah jamaah PT Mahabbul Karim ke situs bersejarah sekitar Kota Makkah bersama pembimbing.",
    tiktokUrl: COMPANY_INFO.tiktokUrl,
    accentTheme: "makkah",
  },
  {
    id: "ziarah-raodah",
    title: "Ziarah Raodah",
    location: "Masjid Nabawi, Madinah",
    caption:
      "Momen khusyuk jamaah berkunjung dan berdoa di Taman Surga Raodah, Masjid Nabawi dengan pendampingan teratur.",
    tiktokUrl: COMPANY_INFO.tiktokUrl,
    accentTheme: "raodah",
  },
  {
    id: "umrah-pertama",
    title: "Pelaksanaan Umrah Pertama",
    location: "Masjidil Haram, Makkah",
    caption:
      "Kebersamaan rombongan jamaah asal Bone menunaikan thawaf dan sa'i pada pelaksanaan umrah pertama.",
    tiktokUrl: COMPANY_INFO.tiktokUrl,
    accentTheme: "umrah",
  },
];

export const DEMO_TESTIMONIALS: DemoTestimonial[] = [
  {
    id: "testi-1",
    name: "Hj. Rosmini & Keluarga",
    origin: "Kec. Tanete Riattang, Kab. Bone",
    packageTaken: "Umrah Reguler",
    quote:
      "Alhamdulillah sangat terbantu karena kantornya dekat di Macege. Waktu manasik di Watampone dijelaskan pelan-pelan, jadi kami yang sudah berumur tidak bingung saat di Madinah dan Makkah.",
    rating: 5,
  },
  {
    id: "testi-2",
    name: "H. Syamsuddin",
    origin: "Kec. Mare, Kab. Bone",
    packageTaken: "Umrah Keluarga",
    quote:
      "Dari keberangkatan kumpul menuju Bandara Sultan Hasanuddin sampai pulang lagi ke Bone, tim MK Tour & Travel sigap membantu koper dan kebutuhan jamaah. InsyaAllah berkah dan amanah.",
    rating: 5,
  },
  {
    id: "testi-3",
    name: "Ibu Nurhayati",
    origin: "Perantau Bone di Makassar",
    packageTaken: "Pendaftaran Orang Tua dari Bone",
    quote:
      "Saya mendaftarkan orang tua yang tinggal di Bone lewat WhatsApp Admin MK. Prosesnya jelas, transparan, dan saya tenang karena ada pendampingan langsung dari Bone sampai Tanah Suci.",
    rating: 5,
  },
];

export const BONE_DISTRICTS_SUGGESTIONS: string[] = [
  "Kec. Tanete Riattang, Bone",
  "Kec. Tanete Riattang Barat, Bone",
  "Kec. Tanete Riattang Timur, Bone",
  "Kec. Mare, Bone",
  "Kec. Awangpone, Bone",
  "Kec. Palakka, Bone",
  "Kec. Sibulue, Bone",
  "Kec. Kajuara, Bone",
  "Kec. Lappariaja, Bone",
  "Kec. Ulaweng, Bone",
  "Perantau Bone di Makassar",
  "Perantau Bone di Kalimantan",
  "Perantau Bone di Jakarta / Jawa",
];

export const DEMO_AGENT: DemoAgentProfile = {
  code: "UST-AHMAD",
  name: "Ust. Ahmad",
  roleTitle: "Mitra Syiar Resmi (Mode Demo)",
  area: "Watampone & Kec. Tanete Riattang, Bone",
  phoneDisplay: "0812-4100-XXXX",
  initialClicks: 38,
};

/**
 * Daftar kode agen dikenal pada mode demo untuk menampilkan nama mitra
 * saat link ?ref=KODE dibuka. Kode lain tetap didukung secara dinamis.
 */
export const KNOWN_DEMO_AGENTS: Record<string, string> = {
  "UST-AHMAD": "Ust. Ahmad",
  "HJ-RAHMA": "Hj. Rahmawati (Mitra Mare)",
  "MK-BONE": "Tim Syiar MK Bone",
};

export const INITIAL_DEMO_LEADS: LeadRecord[] = [
  {
    id: "lead-demo-1",
    bookingCode: "MK-2027-1042",
    fullName: "H. Baharuddin",
    whatsapp: "0852-9910-4421",
    origin: "Kec. Tanete Riattang Barat, Bone",
    packageId: "umrah-januari-2027",
    packageName: "Paket Umrah Januari 2027",
    referralCode: "UST-AHMAD",
    referralAgentName: "Ust. Ahmad",
    createdAt: "2026-12-08T09:15:00+08:00",
    status: "Terdaftar",
    estimatedCommissionIdr: 1500000,
    isFromLocalDemo: false,
  },
  {
    id: "lead-demo-2",
    bookingCode: "MK-2027-1058",
    fullName: "Ibu St. Aminah",
    whatsapp: "0813-5521-7780",
    origin: "Kec. Mare, Bone",
    packageId: "umrah-ramadhan",
    packageName: "Paket Umrah Ramadhan",
    referralCode: "UST-AHMAD",
    referralAgentName: "Ust. Ahmad",
    createdAt: "2026-12-10T14:40:00+08:00",
    status: "Menunggu DP",
    estimatedCommissionIdr: 1750000,
    isFromLocalDemo: false,
  },
  {
    id: "lead-demo-3",
    bookingCode: "MK-2027-1071",
    fullName: "Andi Mappanyukki",
    whatsapp: "0821-8840-3109",
    origin: "Perantau Bone di Makassar",
    packageId: "haji-khusus-kuota-pemerintah",
    packageName: "Porsi Haji Khusus (Kuota Pemerintah)",
    referralCode: "UST-AHMAD",
    referralAgentName: "Ust. Ahmad",
    createdAt: "2026-12-11T16:20:00+08:00",
    status: "Follow-up WA",
    estimatedCommissionIdr: 2500000,
    isFromLocalDemo: false,
  },
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
