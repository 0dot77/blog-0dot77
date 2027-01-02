import { NextRequest, NextResponse } from "next/server";
import type { Lang } from "@/lib/blog";
import { getBlogEntries } from "@/lib/blog-feed";

const VALID_LANGS = new Set(["ko", "en"]);

export async function GET(req: NextRequest) {
  const lang = req.nextUrl.searchParams.get("lang") ?? "ko";
  if (!VALID_LANGS.has(lang)) {
    return NextResponse.json({ error: "Invalid lang" }, { status: 400 });
  }
  const posts = getBlogEntries(lang as Lang);
  return NextResponse.json(posts.map(({ slug, lang, title, date, description, media, series, tags }) => (
    { slug, lang, title, date, description, media, series, tags }
  )));
}
