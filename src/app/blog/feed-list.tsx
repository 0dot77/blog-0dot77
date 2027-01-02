import Image from "next/image";
import Link from "next/link";
import { entryFilters, getBlogEntries, getBlogFilters } from "@/lib/blog-feed";
import type { Lang } from "@/lib/blog";

export function FeedList({ lang = "ko", selected }: { lang?: Lang; selected?: string }) {
  const ko = lang === "ko";
  const posts = getBlogEntries(lang).filter(post =>
    !selected || entryFilters(post).some(filter => filter.key === selected)
  );
  const filters = getBlogFilters(lang).sort((a, b) => {
    const order = ["daily-immersive", "sprint", "writing"];
    return Number(order.includes(b.key)) - Number(order.includes(a.key));
  });

  return (
    <main className="archive" lang={lang}>
      <header className="page-title">
        <h1>Blog</h1>
        <p>{ko ? "기술을 실험하고, 만들고, 가르치며 쓴 글입니다." : "Notes on building, testing and teaching creative technology."}</p>
        <nav aria-label="Language">
          <Link href="/blog" aria-current={ko ? "page" : undefined}>KR</Link>
          <Link href="/blog?lang=en" aria-current={!ko ? "page" : undefined}>EN</Link>
        </nav>
      </header>
      {ko && <nav className="series" aria-label="Series and tags">
        <Link href="/blog" aria-current={!selected ? "page" : undefined}>All</Link>
        {filters.map(({key, label}) => (
          <Link key={key} href={`/blog/tag/${encodeURIComponent(key)}`} aria-current={selected === key ? "page" : undefined} prefetch={false}>{label}</Link>
        ))}
      </nav>}
      {posts.length === 0 && <p>{ko ? "아직 글이 없습니다." : "No posts yet."}</p>}
      <div className="experiments">
        {posts.map(post => {
          const media = post.media[0];
          const cover = media?.type === "image" ? media.src : media?.poster;
          return (
            <Link key={post.slug} href={`/blog/${lang}/${post.slug}`} prefetch={false}>
              {cover && <Image src={cover} width={640} height={400} alt="" />}
              <time dateTime={post.date}>{post.date}</time>
              <h2>{post.title} ↗</h2>
              <p>{post.description || post.tags.map(tag => tag.label).join(" · ")}</p>
            </Link>
          );
        })}
      </div>
      <section className="newsletter">
        <h2>Newsletter</h2>
        <p>{ko ? "새 글이 올라오면 이메일로 알려드립니다." : "Get new posts by email."}</p>
        <form action={`https://buttondown.com/api/emails/embed-subscribe/${process.env.NEXT_PUBLIC_BUTTONDOWN_USERNAME ?? "0dot77"}`} method="post">
          <input type="email" name="email" aria-label="Email" placeholder={ko ? "이메일 주소" : "Email address"} required />
          <button type="submit">{ko ? "구독" : "Subscribe"} ↗</button>
        </form>
      </section>
    </main>
  );
}
