import "./globals.css";
import { Suspense } from "react";
import Script from "next/script";
import type { Metadata, Viewport } from "next";
import { DM_Mono, DM_Sans, Sora } from "next/font/google";
import { bowlby, grandstander } from "@/components/storefront/playful/fonts";
import "@/components/storefront/playful/playful.css";
import { ClerkProvider } from "@clerk/nextjs";
import { CartProvider } from "@/lib/cart-context";
import { Toaster } from "@/components/ui/sonner";
import { RouteProgress } from "@/components/storefront/route-progress";
import { MobileCartBar } from "@/components/storefront/mobile-cart-bar";
import { MobileCartSpacer } from "@/components/storefront/mobile-cart-spacer";
import { MobileBottomNav } from "@/components/storefront/mobile-bottom-nav";
import { BulkQuoteSheet } from "@/components/storefront/bulk-quote-sheet";
import { StoreBootProvider } from '@/components/storefront/store-boot-provider';

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-sora",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-dm-mono",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://qrevix.com";

const SITE_TITLE = "Qrevix: Need it? Get it today.";
const SITE_DESCRIPTION =
  "Shopping for your home, shop or event in Hyderabad. Same-day delivery, a lower price when you buy more, and a clear bill with every order.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s · Qrevix",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Qrevix",
  keywords: [
    "Qrevix",
    "online shopping Hyderabad",
    "monthly shopping",
    "home delivery Hyderabad",
    "wholesale marketplace",
    "wholesale supplies",
    "verified suppliers",
    "B2B procurement",
    "B2B marketplace",
    "bulk ordering",
    "bulk pricing",
    "tiered pricing",
    "kirana supply",
    "restaurant supply",
    "GST invoice",
    "same-day delivery",
    "Hyderabad",
  ],
  authors: [{ name: "Qrevix" }],
  robots: { index: true, follow: true },
  // Favicon and app icons come from app/favicon.ico, app/icon.png and app/apple-icon.png.
  openGraph: {
    type: "website",
    siteName: "Qrevix",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    locale: "en_IN",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Qrevix: need it? Get it today",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#F7A873",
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
          colorPrimary: "#14110F",
          colorText: "#14110F",
          colorBackground: "#FFFFFF",
          borderRadius: "0.875rem",
          fontFamily: "var(--font-grandstander), system-ui, sans-serif",
        },
      }}
    >
      <html lang="en" suppressHydrationWarning className={`${dmSans.variable} ${sora.variable} ${dmMono.variable} ${bowlby.variable} ${grandstander.variable}`}>
        <body className="font-sans antialiased">
          <Script
            src="https://www.googletagmanager.com/gtm.js?id=GTM-5NSRCP92"
            strategy="afterInteractive"
          />
          <Script id="gtag-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});`}
          </Script>
          <CartProvider>
            <StoreBootProvider>
              <Suspense fallback={null}>
                <RouteProgress />
              </Suspense>
              {children}
              <MobileCartSpacer />
              <MobileCartBar />
              <MobileBottomNav />
              <BulkQuoteSheet />
            </StoreBootProvider>
          </CartProvider>
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  );
}
