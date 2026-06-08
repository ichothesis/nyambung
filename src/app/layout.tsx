import type { Metadata, Viewport } from "next";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Katautan — Teka-teki Kata Harian",
  description:
    "Katautan: temukan tautan antar kata. Susun 16 kata ke dalam 4 kelompok tersembunyi. Teka-teki baru setiap hari.",
  applicationName: "Katautan",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Katautan",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1117" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

// Runs before paint to set the theme class and avoid a flash of the wrong theme.
const themeInitScript = `
(function() {
  try {
    // Default to light (day) mode; only go dark if the user explicitly chose it.
    var stored = localStorage.getItem('bm-theme');
    if (stored === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-[100dvh] antialiased">
        {children}
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}
