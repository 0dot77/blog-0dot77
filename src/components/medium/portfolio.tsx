import Link from "next/link";
import type { ReactNode } from "react";
import { navigation } from "@/data/works";

export function Portfolio({ home = false, children }: { home?: boolean; children: ReactNode }) {
  const prefix = home ? "" : "/";

  return (
    <div className="md">
      <header className="md-edge md-header">
        {home ? <h1>Taeyang Yoo</h1> : <Link href="/">Taeyang Yoo</Link>}
        <nav aria-label="Portfolio">
          <Link href={`${prefix}#index`}>Index</Link>
          <Link href={`${prefix}#information`}>Information</Link>
          <Link href={navigation[0].href}>Blog</Link>
          <Link href={navigation[1].href}>Collection</Link>
        </nav>
      </header>
      {children}
    </div>
  );
}
