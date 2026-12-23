import type { Metadata, Viewport } from "next";
import { Inter_Tight, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const sans = Inter_Tight({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sungaiutik.com"),
  title: {
    default: "Sungai Utik · Dusun Dayak Iban di Hulu Kapuas",
    template: "%s · Sungai Utik",
  },
  description:
    "Sungai Utik adalah dusun Dayak Iban di hulu Kapuas, Kapuas Hulu. Hutan adat 9.500 hektar, rumah betang 216 meter, dan kunjungan yang dikelola Pokdarwis Keling Menua.",
  openGraph: {
    title: "Sungai Utik · Dusun Dayak Iban di Hulu Kapuas",
    description:
      "Hutan adat 9.500 hektar dan rumah betang 216 meter di hulu Kapuas, dikelola bersama warga dan lembaga adat.",
    url: "/",
    siteName: "Sungai Utik",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/hero/hero-1.webp",
        width: 1920,
        height: 1280,
        alt: "Hutan adat Sungai Utik di hulu Kapuas",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sungai Utik · Dusun Dayak Iban di Hulu Kapuas",
    description: "Hutan adat 9.500 hektar dan rumah betang 216 meter di hulu Kapuas.",
    images: ["/hero/hero-1.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#121212",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className={`${sans.variable} ${mono.variable}`}>
        <noscript>
          <style>{`[data-reveal],[data-stagger]>*{opacity:1!important;transform:none!important}`}</style>
        </noscript>{children}</body>
    </html>
  );
}
