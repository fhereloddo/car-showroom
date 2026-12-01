import type { Metadata } from "next";
import { Geologica } from "next/font/google";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import "./globals.css";

const geologica = Geologica({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-geologica",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bandung Oto Butik — Kurasi Mobil Eropa & Koleksi Terpilih",
  description:
    "Galeri otomotif kurasi mobil Eropa, sport, dan executive pilihan di Bandung dan PIK 2 Jakarta, didukung bengkel spesialis internal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={geologica.variable}>
      <body>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
