import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "పల్లె పండెం కోడి · Palle Pandhem Kodi",
    template: "%s · Palle Pandhem Kodi",
  },
  description:
    "Native chickens, fertile eggs, chicks and KG sale from Bhimavaram and Tamil Nadu (Salem). Enquire directly on WhatsApp.",
  applicationName: "Palle Pandhem Kodi",
  openGraph: {
    title: "Palle Pandhem Kodi · పల్లె పండెం కోడి",
    description:
      "Native chickens, fertile eggs, chicks and KG sale from Bhimavaram and Tamil Nadu (Salem).",
    type: "website",
    locale: "te_IN",
    alternateLocale: ["en_IN"],
    images: [{ url: "/og-cover.png", width: 1200, height: 630, alt: "Palle Pandhem Kodi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Palle Pandhem Kodi · పల్లె పండెం కోడి",
    description: "Native poultry from Bhimavaram and Tamil Nadu (Salem).",
    images: ["/og-cover.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0e4a2b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="te" suppressHydrationWarning>
      <body className="min-h-screen bg-cream text-ink antialiased">
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#1b1a14",
              color: "#fbf5e6",
              border: "1px solid rgba(242,165,22,0.45)",
              borderRadius: "16px",
              fontFamily: "inherit",
            },
          }}
        />
      </body>
    </html>
  );
}
