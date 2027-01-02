import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import Image from "next/image";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Taeyang Yoo — Creative Technologist & Educator",
  description:
    "Creative Technologist & Educator. 공연과 XR을 위한 인터랙티브 시스템을 개발하고 디지털 미디어와 무대 디자인을 가르칩니다.",
  metadataBase: new URL("https://0dot77.com"),
  openGraph: {
    title: "Taeyang Yoo — Creative Technologist & Educator",
    description:
      "Creative Technologist & Educator. 공연과 XR을 위한 인터랙티브 시스템을 개발하고 디지털 미디어와 무대 디자인을 가르칩니다.",
    url: "https://0dot77.com",
    siteName: "0dot77",
    locale: "ko_KR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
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
      <body className={`${jetbrainsMono.variable} antialiased`}>
        <header className="site-bar" id="top">
          <Link href="/"><Image src="/0dot77.svg" width={29} height={29} alt="" />0dot77</Link>
          <nav aria-label="Main">
            <Link href="/#works">Works</Link>
            <Link href="/#teaching">Teaching</Link>
            <Link href="/blog">Blog</Link>
            <a href="#contact">Contact ↘</a>
          </nav>
        </header>
        {children}
        <footer className="site-footer" id="contact">
          <div>Taeyang Yoo<span>Creative Technologist &amp; Educator</span></div>
          <a href="mailto:yty0706@gmail.com">yty0706@gmail.com ↗</a>
          <a href="https://github.com/0dot77">GitHub ↗</a>
          <a href="https://www.instagram.com/zerodotsevenseven/">Instagram ↗</a>
          <a href="#top">Top ↑</a>
          <small>© {new Date().getFullYear()} 0dot77</small>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
