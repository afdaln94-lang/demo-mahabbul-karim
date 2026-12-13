import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_TITLE =
  "PT Mahabbul Karim (MK Tour & Travel) — Umrah & Haji Khusus Kabupaten Bone";
const SITE_DESCRIPTION =
  "Website Resmi & Sistem Kemitraan Digital PT Mahabbul Karim (MK Tour & Travel) Kabupaten Bone, Sulawesi Selatan. Paket Umrah Januari 2027, Umrah Ramadhan, dan Porsi Haji Khusus.";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      "https://demo-mahabbul-karim.vercel.app"
  ),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  icons: {
    icon: [{ url: "/images/logo-mk.jpg", type: "image/jpeg" }],
    shortcut: [{ url: "/images/logo-mk.jpg", type: "image/jpeg" }],
    apple: [{ url: "/images/logo-mk.jpg", type: "image/jpeg" }],
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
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
      </head>
      <body className="font-sans text-slate-900 bg-white antialiased selection:bg-amber-200 selection:text-emerald-950">
        {children}
      </body>
    </html>
  );
}
