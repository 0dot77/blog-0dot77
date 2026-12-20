import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import AsciiDolphin from "@/components/AsciiDolphin";
import "./globals.css";

const description = "Taeyang Yoo, Technical Director. I make tools for artists. I make art with tools.";

export const metadata: Metadata = {
  title: "Taeyang Yoo — 0dot77",
  description,
  metadataBase: new URL("https://0dot77.com"),
  openGraph: {
    title: "Taeyang Yoo — 0dot77",
    description,
    url: "https://0dot77.com",
    siteName: "0dot77",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/PretendardVariable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="0dot77 Blog (KR)"
          href="/feed/ko"
        />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="0dot77 Blog (EN)"
          href="/feed/en"
        />
      </head>
      <body className="antialiased">
        {children}
        <AsciiDolphin />
        <Analytics />
      </body>
    </html>
  );
}
