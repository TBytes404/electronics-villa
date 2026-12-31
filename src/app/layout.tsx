import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { siteConfig } from "@/data/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const metaTitle = "Electronics Villa — Samsung Authorised Showroom, Delhi";

export const metadata: Metadata = {
  title: {
    default: metaTitle,
    template: "%s | Electronics Villa",
  },
  description: siteConfig.description,
  applicationName: siteConfig.brandName,
  keywords: [
    "Samsung showroom Delhi",
    "Samsung Authorised Brand Showroom",
    "Electronics Villa",
    "Samsung Galaxy Delhi",
    "Samsung TV showroom",
    "Samsung appliances Delhi",
  ],
  appleWebApp: {
    title: siteConfig.brandName,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: siteConfig.brandName,
    title: metaTitle,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: metaTitle,
    description: siteConfig.description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070709",
  colorScheme: "dark",
};

const noScriptVisibilityStyle = [
  "[data-motion-reveal],[data-motion-hero],[data-motion-drawer],[data-motion-tile]",
  "{opacity:1!important;transform:none!important;translate:none!important;scale:none!important;rotate:none!important;clip-path:none!important;transition:none!important;animation:none!important}",
  "[data-motion-dialog]{transition:none!important}",
].join("");

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <noscript>
          <style>{noScriptVisibilityStyle}</style>
        </noscript>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:border focus:border-accent-soft focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
