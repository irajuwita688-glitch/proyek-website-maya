import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "katex/dist/katex.min.css";
import { MotionProvider } from "@/components/motion-provider";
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

const SITE_TITLE = "Maya Olinvia · Belajar Fisika Listrik Statis";
const SITE_DESCRIPTION =
  "Portofolio akademik dan media pembelajaran fisika interaktif Listrik Statis: materi lengkap dan tiga laboratorium virtual (rambut berdiri, tangkap partikel, serta medan listrik 3D).";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  applicationName: "Maya Olinvia · Fisika Listrik Statis",
  title: {
    default: SITE_TITLE,
    template: "%s · Maya Olinvia",
  },
  description: SITE_DESCRIPTION,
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
  creator: "Maya Olinvia",
  openGraph: {
    title: SITE_TITLE,
    description:
      "Materi, simulasi, dan laboratorium virtual Listrik Statis yang dirancang untuk kelas dan belajar mandiri.",
    type: "website",
    locale: "id_ID",
    siteName: "Maya Olinvia",
    url: "/",
    images: [
      {
        url: "/og-cover.png",
        width: 1200,
        height: 630,
        alt: "Maya Olinvia · Belajar Fisika Listrik Statis",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description:
      "Materi, simulasi, dan laboratorium virtual Listrik Statis yang dirancang untuk kelas dan belajar mandiri.",
    images: ["/og-cover.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#2563eb",
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
