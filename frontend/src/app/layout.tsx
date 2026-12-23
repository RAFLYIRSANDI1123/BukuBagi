import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import ClientShell from "@/components/ClientShell";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-plus-jakarta-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001",
  ),
  title: "BukuBagi | Platform Donasi Buku Akademik",
  description:
    "Platform donasi buku akademik untuk mahasiswa Indonesia. Bagikan ilmu, bantu sesama.",
  icons: {
    icon: "/logo-bukubagi.jpg",
    shortcut: "/logo-bukubagi.jpg",
    apple: "/logo-bukubagi.jpg",
  },
  openGraph: {
    title: "BukuBagi | Platform Donasi Buku Akademik",
    description: "Platform donasi buku akademik untuk mahasiswa Indonesia.",
    images: ["/logo-bukubagi.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${plusJakartaSans.variable}`}>
      <head>
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"
          rel="stylesheet"
        />
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css"
          rel="stylesheet"
        />
      </head>
      <body>
        <ClientShell>{children}</ClientShell>
      </body>
    </html>
  );
}
