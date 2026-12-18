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
        <div className="md-edge" id="index">
          <h1>Index</h1>
          <div className="md-index">
            {[...years].sort(([a], [b]) => (b ?? -Infinity) - (a ?? -Infinity)).map(([year, group]) => (
              <section className="md-year-group" key={year ?? "undated"}>
                <h2 className="md-index-year">{year ?? "—"}</h2>
                <ul className="md-index-list">
                  {group.map((work) => {
                    const { x, y, wavelength } = getFieldSource(work);
                    // Full credits, including the collaborators in parentheses, stay on the work page.
                    const role = english(work.role, work.en?.role)?.split(" (")[0];
                    return (
                      <li className="md-index-row" key={work.slug}>
                        <Link
                          className="md-index-work"
                          href={`/works/${work.slug}`}
                          lang={hasHangul(work.title) ? "ko" : undefined}
                          data-source={work.slug}
                          data-fx={x}
                          data-fy={y}
                          data-fl={wavelength}
                        >
                          {work.title}
                        </Link>
                        {role && <p className="md-index-role"><KoreanNames text={role} /></p>}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </main>
    </Portfolio>
  );
}
