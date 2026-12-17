import Link from "next/link";
import { entryFilters, getBlogEntries, getBlogFilters } from "@/lib/blog-feed";
import { ContactSheet } from "./contact-sheet";
import { FilterStrip } from "./filter-strip";

export function FeedList({ selected }: { selected?: string }) {
  const entries = getBlogEntries("ko").filter((entry) =>
    !selected || entryFilters(entry).some(({ key }) => key === selected),
  );
  const filters = getBlogFilters("ko");
  const listPath = selected ? `/blog/tag/${encodeURIComponent(selected)}` : "/blog";

  return (
    <main className="bf-list">
      <h1 className="sr-only">Blog</h1>
      <FilterStrip>
        <Link href="/blog" aria-current={!selected ? "page" : undefined}>All</Link>
        {filters.map(({ key, label }) => (
          <Link
            key={key}
            href={`/blog/tag/${encodeURIComponent(key)}`}
            aria-current={key === selected ? "page" : undefined}
            prefetch={false}
          >
            {label}
          </Link>
        ))}
      </FilterStrip>
      <ContactSheet
        key={listPath}
        path={listPath}
        entries={entries.map(({ slug, lang, kind, title, date, description, tags, media }) => (
          { slug, lang, kind, title, date, description, tags, media }
        ))}
      />
      <section className="bf-newsletter">
        <h2>Newsletter</h2>
        <p>Get an email when a new post is published.</p>
        <form
          action={`https://buttondown.com/api/emails/embed-subscribe/${process.env.NEXT_PUBLIC_BUTTONDOWN_USERNAME ?? "0dot77"}`}
          method="post"
        >
          <input type="email" name="email" aria-label="Email address" placeholder="Email address" required />
          <button type="submit">Subscribe</button>
        </form>
      </section>
    </main>
  );
}
