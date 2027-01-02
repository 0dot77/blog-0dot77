import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { blogLanguages, entryFilters, getBlogEntries, getBlogEntry } from "@/lib/blog-feed";
import Giscus from "@/components/Giscus";

export const dynamicParams = false;

export function generateStaticParams() {
  return blogLanguages.flatMap((lang) =>
    getBlogEntries(lang).map((post) => ({ lang, slug: post.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const language = blogLanguages.find(l => l === lang);
  const post = language && getBlogEntries(language).find(item => item.slug === slug);
  if (!post) return {};

  const otherLang = lang === "ko" ? "en" : "ko";

  return {
    title: `${post.title} — 0dot77`,
    description: post.description,
    alternates: {
      languages: {
        [lang]: `/blog/${lang}/${slug}`,
        ...(getBlogEntries(otherLang).some(item => item.slug === slug) && { [otherLang]: `/blog/${otherLang}/${slug}` }),
      },
    },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.date,
      locale: lang === "ko" ? "ko_KR" : "en_US",
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const language = blogLanguages.find(l => l === lang);
  const result = language && await getBlogEntry(language, slug);
  if (!result) notFound();

  const { entry: post, html, previous, next } = result;
  const otherLang = lang === "ko" ? "en" : "ko";
  const otherPost = getBlogEntries(otherLang).some(item => item.slug === slug);

  return (
    <main className="reading" lang={lang}>
      <header>
        <Link href={lang === "ko" ? "/blog" : "/blog?lang=en"}>← Blog</Link>
        <time dateTime={post.date}>{post.date}</time>
        {otherPost && (
          <Link href={`/blog/${otherLang}/${slug}`}>{otherLang === "ko" ? "KR" : "EN"}</Link>
        )}
      </header>
      <h1>{post.title}</h1>
      <p>{post.description}</p>
      {lang === "ko" && <nav className="series" aria-label="Tags">
        {entryFilters(post).map(({ key, label }) => (
          <Link key={key} href={`/blog/tag/${encodeURIComponent(key)}`}>{label}</Link>
        ))}
      </nav>}
      {post.media.map(media => {
        if (media.type === "youtube") return (
          <iframe key={media.id} className="w-full aspect-video" title={post.title}
            src={`https://www.youtube-nocookie.com/embed/${media.id}`} allowFullScreen />
        );
        if (media.type === "video") return <video controls key={media.src} src={media.src} poster={media.poster} />;
        return <Image key={media.src} src={media.src} alt={media.alt || post.title} width={960} height={640} className="h-auto" />;
      })}
      <article
        className="prose"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {post.work && <Link href={`/works/${post.work.slug}`}>{post.work.title} ↗</Link>}
      <nav className="neighbors" aria-label="Other posts">
        {previous && <Link href={`/blog/${lang}/${previous.slug}`}>← {previous.title}</Link>}
        {next && <Link href={`/blog/${lang}/${next.slug}`}>{next.title} →</Link>}
      </nav>
      <section className="mt-20 pt-10 border-t border-border">
        <Giscus lang={lang as "ko" | "en"} />
      </section>
    </main>
  );
}
