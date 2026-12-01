import type { Metadata } from "next";
import { Geologica } from "next/font/google";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { SITE_CONFIG } from "@/lib/content";
import "./globals.css";

const geologica = Geologica({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-geologica",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${SITE_CONFIG.brand} — ${SITE_CONFIG.tagline}`,
  description:
    "Kurasi mobil Eropa dan koleksi pilihan di Galeri Tamblong Bandung & PIK 2 Jakarta, didampingi bengkel spesialis internal.",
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
