import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { CartProvider } from "@/lib/cart-context";
import { CategoryNavRail } from "@/components/CategoryNavRail";

export const metadata: Metadata = {
  title: "Nordic Muslim",
  description:
    "Nordic Muslim – muslimska kläder för alla tillfällen. Baati, Dirac, Macwiis, Khamis, klänningar och sjalar.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32", type: "image/x-icon" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#3f3530",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv">
      <body className="min-h-screen">
        <CartProvider>
          <div className="storefront-shell min-h-screen lg:pl-56">{children}</div>
        </CartProvider>
        <Suspense fallback={null}>
          <CategoryNavRail />
        </Suspense>
      </body>
    </html>
  );
}
