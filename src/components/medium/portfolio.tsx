import Link from "next/link";
import type { ReactNode } from "react";
import { navigation } from "@/data/works";

type PortfolioPage = "works" | "information" | "blog";

export function PortfolioNav({ current }: { current?: PortfolioPage }) {
  return (
    <nav aria-label="Portfolio">
      <Link href="/works" aria-current={current === "works" ? "page" : undefined}>Index</Link>
      <Link href="/information" aria-current={current === "information" ? "page" : undefined}>Information</Link>
      <Link href={navigation[0].href} aria-current={current === "blog" ? "page" : undefined}>Blog</Link>
      <Link href={navigation[1].href}>Collection</Link>
    </nav>
  );
}

export function Portfolio({ current, blog = false, children }: { current?: PortfolioPage; blog?: boolean; children: ReactNode }) {
  return (
    <div className={blog ? "md md-blog" : current ? `md md-archive md-${current}-page` : "md"}>
      <header className="md-edge md-header">
        <Link href="/">Taeyang Yoo</Link>
        <PortfolioNav current={blog ? "blog" : current} />
      </header>
      {children}
    </div>
  );
}
