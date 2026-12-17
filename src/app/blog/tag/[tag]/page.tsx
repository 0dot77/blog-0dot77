import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FeedList } from "@/components/blog/feed-list";
import { getBlogFilters } from "@/lib/blog-feed";

export const dynamicParams = false;

export function generateStaticParams() {
  return getBlogFilters("ko").map(({ key }) => ({ tag: key }));
}

export async function generateMetadata({ params }: { params: Promise<{ tag: string }> }): Promise<Metadata> {
  const { tag } = await params;
  const filter = getBlogFilters("ko").find(({ key }) => key === tag);
  return filter ? { title: `${filter.label} — Blog — 0dot77` } : {};
}

export default async function BlogTagPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  if (!getBlogFilters("ko").some(({ key }) => key === tag)) notFound();

  return <FeedList selected={tag} />;
}
