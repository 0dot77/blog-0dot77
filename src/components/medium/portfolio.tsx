import Link from "next/link";
import type { ReactNode } from "react";
import { navigation } from "@/data/works";

export function Portfolio({ home = false, blog = false, children }: { home?: boolean; blog?: boolean; children: ReactNode }) {
  const prefix = home ? "" : "/";

  return (
    <div className={home ? "md md-home" : blog ? "md md-blog" : "md"}>
      <header className="md-edge md-header">
        {home ? <h1>Taeyang Yoo</h1> : <Link href="/">Taeyang Yoo</Link>}
        <nav aria-label="Portfolio">
          <Link href={`${prefix}#index`}>Index</Link>
          <Link href={`${prefix}#information`}>Information</Link>
          <Link href={navigation[0].href} aria-current={blog ? "page" : undefined}>Blog</Link>
          <Link href={navigation[1].href}>Collection</Link>
        </nav>
      </header>
      {children}
    </div>
  );
}
