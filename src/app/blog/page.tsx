import { FeedList } from "./feed-list";

export const metadata = { title: "Blog — Taeyang Yoo" };

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  return <FeedList lang={(await searchParams).lang === "en" ? "en" : "ko"} />;
}
