import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_KR } from "next/font/google";
import ThemeProvider from "@/components/theme-provider";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import StoreInitializer from "@/app/expenses/store-initializer";
import PwaInstall from "@/app/_components/pwa-install";
import SwUpdateNotifier from "./_components/sw-update-notifier";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GRAPICAR 경비",
  description: "GRAPICAR 개인 경비 문서 작성",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "경비" },
};

export const viewport = {
  themeColor: "#111111",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${notoSansKr.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <StoreInitializer />
          <Toaster />
          <div className="flex min-h-screen items-center justify-center font-sans">
            {children}
          </div>
          <PwaInstall />
          <SwUpdateNotifier />
        </ThemeProvider>
      </body>
    </html>
  );
}
