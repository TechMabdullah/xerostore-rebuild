import type { Metadata } from "next";
import { Suspense } from "react";
import { JetBrains_Mono, Plus_Jakarta_Sans, Syne } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/sonner";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Preloader } from "@/components/motion/Preloader";
import { Cursor } from "@/components/motion/Cursor";
import { PageTransition } from "@/components/motion/PageTransition";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingDock } from "@/components/layout/FloatingDock";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { PwaRegister } from "@/components/layout/PwaRegister";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { RecentPurchaseToast } from "@/components/store/RecentPurchaseToast";
import siteContent from "@/content/site-content.json";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "700"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://zerokhann.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteContent.brand.name} — Digital Plans, Wallet & Keys`,
    template: `%s | ${siteContent.brand.name}`,
  },
  description: siteContent.hero.subheadline,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: siteContent.brand.name,
    title: `${siteContent.brand.name} — Digital Plans, Wallet & Keys`,
    description: siteContent.hero.subheadline,
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteContent.brand.name} — Digital Plans, Wallet & Keys`,
    description: siteContent.hero.subheadline,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteContent.brand.name,
    url: siteUrl,
    email: siteContent.brand.email,
    description: siteContent.hero.subheadline,
  };

  const clerkConfigured = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  );

  const shell = (
    <html
      lang="en"
      className={`${syne.variable} ${jakarta.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SmoothScroll>
          <Preloader />
          <Cursor />
          <Suspense fallback={null}>
            <Navbar />
          </Suspense>
          <main id="main-content" className="flex-1">
            <Suspense fallback={null}>
              <PageTransition>{children}</PageTransition>
            </Suspense>
          </main>
          <Footer />
          <FloatingDock />
          <Suspense fallback={null}>
            <MobileBottomBar />
          </Suspense>
          <RecentPurchaseToast />
          <CookieBanner />
          <PwaRegister />
        </SmoothScroll>
        <Toaster theme="light" position="bottom-right" />
        <Analytics />
      </body>
    </html>
  );

  return clerkConfigured ? <ClerkProvider>{shell}</ClerkProvider> : shell;
}
