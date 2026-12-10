import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { QuickViewModal } from "@/components/QuickViewModal";
import { getStoreSettings } from "@/lib/db";
import type { StoreSettings } from "@/lib/types";

export const metadata: Metadata = {
  title: {
    default: "Shra Art | Managed by Shraddha Sutar",
    template: "%s | Shra Art",
  },
  description:
    "Welcome to Shra Art, managed by Shraddha Sutar. Made with Love, Gifted with Emotions.",
  keywords: ["Shra Art", "Shraddha Sutar", "Shra_art"],
  openGraph: {
    title: "Shra Art — Managed by Shraddha Sutar",
    description: "Welcome to Shra Art. Made with Love, Gifted with Emotions.",
    type: "website",
    locale: "en_IN",
    siteName: "Shra Art",
  },
};

const FALLBACK_SETTINGS: StoreSettings = {
  cod_enabled: true,
  free_shipping_threshold: 1499,
  shipping_charge_inr: 79,
  instagram_handle: "@shra_art_1610",
  support_phone: "+91 8830218613",
  support_email: "hello@shraart.in",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let settings = FALLBACK_SETTINGS;
  try {
    settings = getStoreSettings();
  } catch {
    settings = FALLBACK_SETTINGS;
  }

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-cream-100 text-ink">
        <StoreProvider initialSettings={settings}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <QuickViewModal />
        </StoreProvider>
      </body>
    </html>
  );
}
