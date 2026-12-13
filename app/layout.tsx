import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://demo-mahabbul-karim.vercel.app";

const SITE_TITLE =
  "PT Mahabbul Karim (MK Tour & Travel) — Travel Umroh & Haji Khusus Kabupaten Bone";
const SITE_DESCRIPTION =
  "Travel Umroh & Porsi Haji Khusus resmi dari Bone/Watampone bersama PT Mahabbul Karim (MK Tour & Travel). Kantor: Jl. Majang No.2 Macege, Bone.";

const travelAgencyJsonLd = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: "PT Mahabbul Karim (MK Tour & Travel)",
  url: SITE_URL,
  image: `${SITE_URL}/images/logo-mk.jpg`,
  logo: `${SITE_URL}/images/logo-mk.jpg`,
  description: SITE_DESCRIPTION,
  telephone: "(0481) 23488",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Jl. Majang No.2, Macege, Kec. Tanete Riattang Bar.",
    addressLocality: "Kabupaten Bone",
    addressRegion: "Sulawesi Selatan",
    postalCode: "92732",
    addressCountry: "ID",
  },
  areaServed: {
    "@type": "AdministrativeArea",
    name: "Kabupaten Bone, Sulawesi Selatan",
  },
  openingHours: "Mo-Sa 08:00-17:00",
  sameAs: ["https://www.tiktok.com/@mahabbulkarim"],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: [
    "PT Mahabbul Karim",
    "MK Tour & Travel",
    "Travel Umroh Bone",
    "Haji Khusus Bone",
    "Umroh Watampone",
    "Biro Perjalanan Bone",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/images/logo-mk.jpg", type: "image/jpeg" }],
    shortcut: [{ url: "/images/logo-mk.jpg", type: "image/jpeg" }],
    apple: [{ url: "/images/logo-mk.jpg", type: "image/jpeg" }],
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    type: "website",
    locale: "id_ID",
    siteName: "PT Mahabbul Karim (MK Tour & Travel)",
    images: [
      {
        url: "/images/logo-mk.jpg",
        alt: "Logo Resmi PT Mahabbul Karim — MK Tour & Travel Kabupaten Bone",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/images/logo-mk.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#064e3b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(travelAgencyJsonLd),
          }}
        />
      </head>
      <body className="font-sans text-slate-900 bg-white antialiased selection:bg-amber-200 selection:text-emerald-950">
        {children}
      </body>
    </html>
  );
}
