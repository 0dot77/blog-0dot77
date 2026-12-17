import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Giscus from "@/components/Giscus";
import { BackToBlog } from "@/components/blog/list-history";
import { Reel } from "@/components/blog/reel";
import { KoreanNames } from "@/components/medium/korean-names";
import { blogLanguages, entryFilters, getBlogEntries, getBlogEntry, type BlogEntry } from "@/lib/blog-feed";
import { english, hasHangul } from "@/lib/english";

type PostPageProps = { params: Promise<{ lang: string; slug: string }> };

// Every post is prerendered. An unknown address is a 404 without reading files at request time.
export const dynamicParams = false;

export function generateStaticParams() {
  return blogLanguages.flatMap((lang) =>
    getBlogEntries(lang).map(({ slug }) => ({ lang, slug })),
  );
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  const language = blogLanguages.find((entry) => entry === lang);
  const post = language && getBlogEntries(language).find((entry) => entry.slug === slug);
  if (!post) return {};

  const otherLang = lang === "ko" ? "en" : "ko";
  const [media] = post.media;
  const image = media?.type === "image" ? media.src : media?.poster;

  return {
    title: `${post.title} — 0dot77`,
    description: post.description,
    alternates: {
      languages: {
        [lang]: `/blog/${lang}/${slug}`,
        [otherLang]: `/blog/${otherLang}/${slug}`,
      },
    },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.publishedTime,
      locale: lang === "ko" ? "ko_KR" : "en_US",
      ...(image && { images: [image] }),
    },
  };
}

function Neighbor({ post, label }: { post: BlogEntry; label: string }) {
  return (
    <Link href={`/blog/${post.lang}/${post.slug}`}>
      <span>{label}</span>
      <span className="bf-neighbor-title" lang={hasHangul(post.title) ? "ko" : undefined}>{post.title}</span>
    </Link>
  );
}

export default async function BlogPostPage({ params }: PostPageProps) {
  const { lang, slug } = await params;
  const language = blogLanguages.find((entry) => entry === lang);
  if (!language) notFound();

  const post = await getBlogEntry(language, slug);
  if (!post) notFound();

  const { entry, previous, next, html } = post;
  const { work } = entry;
  const workFacts = work ? (["collaborators", "venue", "scale"] as const)
    .map((field) => english(work[field], work.en?.[field]))
    .filter(Boolean).join(" · ") : "";
  const otherLang = language === "ko" ? "en" : "ko";
  const otherPost = getBlogEntries(otherLang).some((other) => other.slug === slug);

  return (
    <main className="bf-detail">
      <div className="bf-rail">
        <header className="bf-post-heading">
          <BackToBlog />
          <time dateTime={entry.date}>{entry.date.replaceAll("-", ".")}</time>
          <h1 lang={hasHangul(entry.title) ? "ko" : undefined}>{entry.title}</h1>
          <ul className="bf-post-tags">
            {entryFilters(entry).map(({ key, label }) => (
              <li key={key}><Link href={`/blog/tag/${encodeURIComponent(key)}`} lang={hasHangul(label) ? "ko" : undefined}>{label}</Link></li>
            ))}
          </ul>
          {work && (
            <div className="bf-linked-work">
              <p>Connected work</p>
              <Link href={`/works/${work.slug}`} lang={hasHangul(work.title) ? "ko" : undefined}>{work.title}</Link>
              {workFacts && <div><KoreanNames text={workFacts} /></div>}
            </div>
          )}
          {otherPost && <Link href={`/blog/${otherLang}/${slug}`}>{otherLang === "ko" ? "KR" : "EN"}</Link>}
        </header>
        {(previous || next) && (
          <nav className="bf-neighbors" aria-label="Blog posts">
            {previous && <Neighbor post={previous} label="Previous" />}
            {next && <Neighbor post={next} label="Next" />}
          </nav>
        )}
      </div>
      <div className="bf-post-main">
        {entry.kind === "demo" && <Reel key={slug} media={entry.media} title={entry.title} />}
        {html && <article className="bf-prose" lang={language} dangerouslySetInnerHTML={{ __html: html }} />}
        {entry.kind === "essay" && (
          <section className="bf-comments">
            <Giscus lang={language} />
          </section>
        )}
      </div>
    </main>
  );
}
