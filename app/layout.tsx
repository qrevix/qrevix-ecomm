import "./globals.css";
import type { Metadata } from "next";
import { DM_Sans, Outfit } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { CartProvider } from "@/lib/cart-context";
import { Toaster } from "@/components/ui/sonner";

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

export const metadata: Metadata = {
  title: "Qrevix Fresh — Farm-Fresh Fruits & Vegetables, Delivered",
  description:
    "Source farm-fresh fruits and vegetables, delivered to your door within 24 hours. Verified growers, transparent pricing, unbeatable freshness.",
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
          <CartProvider>{children}</CartProvider>
          <Toaster />
        </body>
      </html>
    </ClerkProvider>
  );
}
