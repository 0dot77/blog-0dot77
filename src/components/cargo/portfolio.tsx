import Link from "next/link";
import type { ReactNode } from "react";
import { navigation, type Work } from "@/data/works";
import { instrument } from "./font";
import { Plate } from "./plate";

export function Portfolio({ home = false, children }: { home?: boolean; children: ReactNode }) {
  return (
    <div className={`cg ${instrument.variable}`}>
      <header className="cg-header">
        {home ? <h1>Taeyang Yoo</h1> : <Link href="/">Taeyang Yoo</Link>}
        <nav className="cg-nav">
          <Link href={home ? "#works" : "/#works"}>Works</Link>
          <Link href={home ? "#index" : "/#index"}>Index</Link>
          <Link href={home ? "#information" : "/#information"}>Information</Link>
          <Link href={navigation[0].href}>Blog</Link>
          <Link href={navigation[1].href}>Collection</Link>
        </nav>
      </header>
      {children}
    </div>
  );
}

export function Status({ work }: { work: Work }) {
  return work.verified ? null : <span className="cg-small cg-status">○ TODO</span>;
}

export function WorkTile({ work }: { work: Work }) {
  return (
    <Link className="cg-tile" href={`/works/${work.slug}`}>
      <Plate work={work} />
      <div className="cg-caption">
        <p>
          <span className="cg-title">{work.title}</span><Status work={work} />
          {work.year !== null && <> <span className="cg-year">{work.year}</span></>}
        </p>
        {work.role && <p className="cg-small">{work.role}</p>}
      </div>
    </Link>
  );
}

export function WorkLink({ work }: { work: Work }) {
  return <Link href={`/works/${work.slug}`}>{work.title}<Status work={work} /></Link>;
}

export function Swatch({ label, color }: { label: string; color: string }) {
  return <span className="cg-swatch-label"><span className="cg-swatch" style={{ backgroundColor: color }} aria-hidden="true" />{label}</span>;
}
