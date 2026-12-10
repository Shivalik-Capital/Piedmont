import type { Metadata, Viewport } from "next";
import "./globals.css";
import PWARegister from "./components/PWARegister";
import LayoutWrapper from "./components/layout/LayoutWrapper";

export const metadata: Metadata = {
  metadataBase: new URL("https://piedmont-two.vercel.app"),
  title: "Piedmont · Indian Market Dashboard & Analytics",
  description:
    "Indian market data, Nifty 50 company financials, factor screening, portfolio tracking, commodity drivers, and historical market replay.",
  keywords: [
    "Indian stock market",
    "Nifty 50",
    "Macroeconomics India",
    "RBI Repo Rate",
    "FII DII data",
    "Indian equities",
    "Financial dashboard",
  ],
  authors: [{ name: "Piedmont" }],
  creator: "Piedmont",
  publisher: "Piedmont",
  alternates: {
    canonical: "/",
    languages: {
      "en-IN": "/",
      en: "/",
    },
  },
  openGraph: {
    title: "Piedmont · Indian Market Dashboard & Analytics",
    description:
      "Indian market data, Nifty 50 company financials, factor screening, portfolio tracking, and historical market replay.",
    url: "https://piedmont-two.vercel.app",
    siteName: "Piedmont",
    images: [
      {
        url: "/icon.svg",
        width: 512,
        height: 512,
        alt: "Piedmont Logo",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#faf9f6",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN" className="h-full antialiased">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Piedmont" />
        <link rel="manifest" href="/manifest.json" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#faf9f6] text-[#18181b]">
        <PWARegister />
        <LayoutWrapper>{children}</LayoutWrapper>
      </body>
    </html>
  );
}
