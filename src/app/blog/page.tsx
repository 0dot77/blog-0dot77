import type { Metadata } from "next";
import { FeedList } from "@/components/blog/feed-list";

export const metadata: Metadata = { title: "Blog — 0dot77" };

export default function BlogPage() {
  return <FeedList />;
}
