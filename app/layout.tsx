import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title:
    "PT Mahabbul Karim (MK Tour & Travel) — Umrah & Haji Khusus Kabupaten Bone",
  description:
    "Prototipe Website & Sistem Kemitraan Digital PT Mahabbul Karim (MK Tour & Travel) Kabupaten Bone, Sulawesi Selatan. Paket Umrah Januari 2027, Umrah Ramadhan, dan Porsi Haji Khusus.",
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
