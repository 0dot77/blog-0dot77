import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/lab", destination: "/blog/tag/daily-immersive" },
      { source: "/daily", destination: "/blog/tag/daily-immersive" },
      { source: "/lab/:n(\\d{3})", destination: "/blog/ko/daily-immersive---:n" },
      { source: "/daily/:slug", destination: "/blog/ko/:slug" },
      { source: "/sprint", destination: "/blog/tag/sprint" },
      { source: "/sprint/:n(\\d{3})", destination: "/blog/ko/sprint-:n" },
      { source: "/sprint/sprint-:n(\\d{3})", destination: "/blog/ko/sprint-:n" },
      { source: "/tags/dailyimmersive", destination: "/blog/tag/daily-immersive" },
      { source: "/tags/metaSDK", destination: "/blog/tag/metasdk" },
      { source: "/tags/L-System", destination: "/blog/tag/l-system" },
      { source: "/tags/swfitUI", destination: "/blog/tag/swfitui" },
      { source: "/tags/:tag", destination: "/blog/tag/:tag" },
    ].map((redirect) => ({ ...redirect, permanent: true }));
  },
};

export default nextConfig;
