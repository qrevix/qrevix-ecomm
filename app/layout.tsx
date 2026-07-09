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
import { MobileBottomNav } from "@/components/storefront/mobile-bottom-nav";
import { BulkQuoteSheet } from "@/components/storefront/bulk-quote-sheet";
import { StoreBootProvider } from '@/components/storefront/store-boot-provider';
import { MobileSdkProvider } from '@/components/storefront/mobile-sdk-provider';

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

const SITE_TITLE = "Qrevix — Farm-Fresh Produce for Your Business";
const SITE_DESCRIPTION =
  "Qrevix connects Indian businesses with verified farmers for fresh produce procurement. Wholesale vegetables, fruits, dairy, bakery and electronics with tiered B2B pricing, GST invoices, cold-chain delivery and same-day dispatch in Hyderabad.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s · Qrevix",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Qrevix",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Qrevix",
  },
  keywords: [
    "Qrevix",
    "fresh produce",
    "farm to business",
    "verified farmers",
    "cold chain delivery",
    "B2B procurement",
    "B2B marketplace",
    "wholesale produce",
    "wholesale vegetables",
    "wholesale fruits",
    "kirana supply",
    "restaurant supply",
    "GST invoice",
    "bulk pricing",
    "tiered pricing",
    "Hyderabad",
    "dairy",
    "bakery",
    "electronics",
  ],
  authors: [{ name: "Niravana Software Services" }],
  robots: { index: true, follow: true },
  icons: {
    icon: "/icon.png",
    apple: "/apple-icon.png",
    shortcut: "/Qrevix_logo.png",
  },
  openGraph: {
    type: "website",
    siteName: "Qrevix",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    locale: "en_IN",
    images: [
      {
        url: "/Qrevix_logo.png",
        width: 1024,
        height: 1024,
        alt: "Qrevix — Farm-Fresh Produce for Your Business",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/Qrevix_logo.png"],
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
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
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
            <StoreBootProvider>
              <MobileSdkProvider>
                <Suspense fallback={null}>
                  <RouteProgress />
                </Suspense>
                {children}
                <MobileCartSpacer />
                <MobileCartBar />
                <MobileBottomNav />
                <BulkQuoteSheet />
              </MobileSdkProvider>
            </StoreBootProvider>
          </CartProvider>
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  );
}
