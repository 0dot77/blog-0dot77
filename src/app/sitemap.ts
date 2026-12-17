import type { MetadataRoute } from "next";
import { publicWorks } from "@/data/works";
import { blogLanguages, getBlogEntries } from "@/lib/blog-feed";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [
    {
      url: "https://0dot77.com",
      lastModified: new Date().toISOString(),
    },
    {
      url: "https://0dot77.com/blog",
      lastModified: new Date().toISOString(),
    },
    { url: "https://0dot77.com/works" },
    { url: "https://0dot77.com/information" },
  ];

  for (const lang of blogLanguages) {
    const posts = getBlogEntries(lang);
    for (const post of posts) {
      entries.push({
        url: `https://0dot77.com/blog/${lang}/${post.slug}`,
        lastModified: post.publishedTime,
      });
    }
  }

  entries.push(...publicWorks.map(({ slug }) => ({ url: `https://0dot77.com/works/${slug}` })));

  return entries;
}
