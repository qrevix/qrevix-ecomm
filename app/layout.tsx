import "./globals.css";
import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { DM_Sans, Outfit } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { CartProvider } from "@/lib/cart-context";
import { Toaster } from "@/components/ui/sonner";
import { RouteProgress } from "@/components/storefront/route-progress";
import { MobileCartBar } from "@/components/storefront/mobile-cart-bar";
import { MobileCartSpacer } from "@/components/storefront/mobile-cart-spacer";
import { BulkQuoteSheet } from "@/components/storefront/bulk-quote-sheet";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://qrevix.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Qrevix · B2B marketplace for kiranas, restaurants & businesses",
    template: "%s · Qrevix",
  },
  description:
    "Wholesale vegetables, fruits, dairy, cakes and electronics for Indian businesses. Tiered pricing, GST invoices, same-day delivery in Hyderabad.",
  applicationName: "Qrevix",
  keywords: [
    "B2B marketplace",
    "wholesale",
    "kirana supply",
    "restaurant supply",
    "GST invoice",
    "bulk pricing",
    "Hyderabad",
    "vegetables",
    "fruits",
    "dairy",
    "bakery",
    "electronics",
  ],
  authors: [{ name: "Niravana Software Services" }],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "Qrevix",
    title:
      "Qrevix · B2B marketplace for kiranas, restaurants & businesses",
    description:
      "Wholesale vegetables, fruits, dairy, cakes and electronics for Indian businesses. Tiered pricing, GST invoices, same-day delivery in Hyderabad.",
    url: SITE_URL,
    locale: "en_IN",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Qrevix — B2B marketplace",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Qrevix · B2B marketplace",
    description:
      "Wholesale produce, dairy, bakery and electronics for Indian businesses.",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#16A34A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#16A34A",
          colorText: "#1A2E1A",
          colorBackground: "#FAFDF7",
          borderRadius: "0.75rem",
          fontFamily: "var(--font-dm-sans), system-ui, sans-serif",
        },
      }}
    >
      <html lang="en" className={`${dmSans.variable} ${outfit.variable}`}>
        <body className="font-sans antialiased">
          <CartProvider>
            <Suspense fallback={null}>
              <RouteProgress />
            </Suspense>
            {children}
            <MobileCartSpacer />
            <MobileCartBar />
            <BulkQuoteSheet />
          </CartProvider>
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  );
}
