import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "Maya Olinvia · Belajar Fisika Listrik Statis",
    template: "%s · Maya Olinvia",
  },
  description:
    "Portofolio akademik dan media pembelajaran fisika interaktif Listrik Statis: materi lengkap, simulasi Hukum Coulomb, dan visualisasi medan listrik.",
  keywords: [
    "listrik statis",
    "hukum Coulomb",
    "medan listrik",
    "fisika",
    "simulasi fisika",
    "media pembelajaran",
    "Maya Olinvia",
  ],
  authors: [{ name: "Maya Olinvia" }],
  openGraph: {
    title: "Maya Olinvia · Belajar Fisika Listrik Statis",
    description:
      "Materi, simulasi, dan laboratorium virtual Listrik Statis yang dirancang untuk kelas dan belajar mandiri.",
    type: "website",
    locale: "id_ID",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#2563eb",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
