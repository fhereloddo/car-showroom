import type { Metadata } from "next";
import { Geologica } from "next/font/google";
import "./globals.css";

const geologica = Geologica({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-geologica",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bengkel Bandung Oto Butik — Spesialis Mobil Eropa",
  description:
    "Portal layanan pelanggan Bengkel Bandung Oto Butik: booking servis online, pantau progres & persetujuan estimasi, serta cek dan klaim garansi resmi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={geologica.variable}>
      <body>{children}</body>
    </html>
  );
}
