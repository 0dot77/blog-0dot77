import type { Metadata } from "next";
import Link from "next/link";
import { Band } from "@/components/medium/band";
import { KoreanNames } from "@/components/medium/korean-names";
import { Portfolio } from "@/components/medium/portfolio";
import { getFieldSource } from "@/data/field";
import { publicWorks, type Work } from "@/data/works";
import { english, hasHangul } from "@/lib/english";

export const metadata: Metadata = { title: "Index — 0dot77" };

export default function WorksPage() {
  const years = new Map<Work["year"], Work[]>();
  for (const work of publicWorks) {
    const group = years.get(work.year);
    if (group) group.push(work);
    else years.set(work.year, [work]);
  }

  return (
    <Portfolio current="works">
      <main>
        <Band index />
        <div className="md-edge md-section md-text-grid" id="index">
          <h1 className="md-section-title">Index</h1>
          <div className="md-index">
            {[...years].map(([year, group]) => (
              <div className="md-year-group" key={year ?? "undated"}>
                {group.map((work, i) => {
                  const { x, y, wavelength } = getFieldSource(work);
                  const context = english(work.context, work.en?.context) ?? english(work.venue, work.en?.venue);
                  const note = english(work.note, work.en?.note);
                  const role = english(work.role, work.en?.role);
                  return (
                    <div className="md-index-row" key={work.slug}>
                      <span className={i === 0 ? "md-index-year" : "md-index-year md-year-repeat"}>{year ?? "—"}</span>
                      <div className="md-index-work">
                        <Link href={`/works/${work.slug}`} lang={hasHangul(work.title) ? "ko" : undefined} data-source={work.slug} data-fx={x} data-fy={y} data-fl={wavelength}>
                          {work.title}
                        </Link>
                        {note && !context?.includes(note) && <p className="md-small"><KoreanNames text={note} /></p>}
                      </div>
                      <p className="md-index-role"><KoreanNames text={role} /></p>
                      {context && <p className="md-index-context md-secondary"><KoreanNames text={context} /></p>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </main>
      <footer className="md-edge md-footer">© {new Date().getFullYear()} Taeyang Yoo</footer>
    </Portfolio>
  );
}
