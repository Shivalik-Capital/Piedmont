import type { Metadata, Viewport } from "next";
import "./globals.css";
import PWARegister from "./components/PWARegister";
import LayoutWrapper from "./components/layout/LayoutWrapper";

export const metadata: Metadata = {
  metadataBase: new URL("https://piedmont-two.vercel.app"),
  title: "Piedmont · Dated Indian Market Notes",
  description:
    "Dated Indian market shock weeks and macro study notes for students writing reports or testing code.",
  keywords: [
    "Indian markets",
    "macroeconomics India",
    "RBI repo rate",
    "demonetisation 2016",
    "2008 financial crisis India",
    "2020 market crash India",
  ],
  authors: [{ name: "Piedmont · Student project, India" }],
  creator: "Piedmont",
  publisher: "Piedmont",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Piedmont · Dated Indian Market Notes",
    description:
      "Dated Indian market shock weeks and macro study notes for students writing reports or testing code.",
    url: "https://piedmont-two.vercel.app",
    siteName: "Piedmont",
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
        <link rel="manifest" href="/manifest.json" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap"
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
