import Link from "next/link";
import type { ReactNode } from "react";
import { Band } from "@/components/medium/band";
import { KoreanNames } from "@/components/medium/korean-names";
import { Portfolio } from "@/components/medium/portfolio";
import { getFieldSource } from "@/data/field";
import { collection, contacts, fields, publicWorks, skills, tdCli, teaching, type Work } from "@/data/works";
import { english, hasHangul } from "@/lib/english";

function InformationRow({ id, label, children }: { id?: string; label: string; children: ReactNode }) {
  return (
    <div className="md-information-row" id={id}>
      <h3>{label}</h3>
      <div className="md-information-content">{children}</div>
    </div>
  );
}

export default function Home() {
  const years = new Map<Work["year"], Work[]>();
  for (const work of publicWorks) {
    const group = years.get(work.year);
    if (group) group.push(work);
    else years.set(work.year, [work]);
  }

  const school = "Korea National University of Arts";
  const courses = new Map<string, { title: string; org?: string; years: Set<number> }>();
  const englishTeaching = teaching.flatMap(({ title, org, period, audience, course, year, en }) => {
    const englishTitle = english(title, en?.title);
    return englishTitle ? [{
      title: englishTitle,
      org: english(org, en?.org),
      period: english(period, en?.period),
      audience: english(audience, en?.audience),
      course,
      year,
    }] : [];
  });
  for (const { course, title, org, year } of englishTeaching) {
    if (!course) continue;
    const key = JSON.stringify([title, org]);
    const entry = courses.get(key);
    if (entry) entry.years.add(year);
    else courses.set(key, { title, org, years: new Set([year]) });
  }

  return (
    <Portfolio home>
      <main>
        <Band />
        <div className="md-edge md-text-grid md-activities">
          <section className="md-running" aria-labelledby="md-tools-title">
            <h2 className="md-section-title" id="md-tools-title">Tools for artists</h2>
            <p><a href={tdCli.href} target="_blank" rel="noopener noreferrer">{tdCli.label}</a></p>
            <p className="md-secondary">{tdCli.en.description}</p>
            <p><Link href={tdCli.writeup}>Work note</Link></p>
            <p><Link href={collection.href}>{collection.label}</Link></p>
            <p className="md-secondary">{collection.description}</p>
          </section>
          <section aria-labelledby="md-teaching-title">
            <h2 className="md-section-title" id="md-teaching-title">Teaching</h2>
            <p className="md-secondary">{school}</p>
            {[...courses].map(([key, { title, org, years }]) => (
              <p key={key}>
                <KoreanNames text={title} />{" "}
                <span className="md-secondary">
                  {org && <><KoreanNames text={org.replace(`${school} `, "")} /> · </>}
                  {[...years].sort((a, b) => a - b).join(", ")}
                </span>
              </p>
            ))}
            <p className="md-running"><Link href="#teaching">All lectures and workshops</Link></p>
          </section>
        </div>
        <section className="md-edge md-section md-text-grid" id="index" aria-labelledby="md-index-title">
          <h2 className="md-section-title" id="md-index-title">Index</h2>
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
        </section>

        <section className="md-edge md-section md-text-grid" id="information" aria-labelledby="md-information-title">
          <h2 className="md-section-title" id="md-information-title">Information</h2>
          <div className="md-information">
            <InformationRow label="Practice">
              <ul className="md-fields">
                {Object.values(fields).map(({ label, korean }) => (
                  <li key={label}><span lang="en">{label}</span><span className="md-small" lang="ko">{korean}</span></li>
                ))}
              </ul>
            </InformationRow>
            <InformationRow label="Teaching" id="teaching">
              {englishTeaching.map(({ title, audience, org, period }) => (
                <div className="md-information-entry" key={JSON.stringify([title, audience, org, period])}>
                  <p><KoreanNames text={title} />{audience && <> <span className="md-small"><KoreanNames text={audience} /></span></>}</p>
                  <p className="md-secondary">{org && <KoreanNames text={org} />}</p>
                  {period && <p className="md-secondary">{period}</p>}
                </div>
              ))}
            </InformationRow>
            <InformationRow label="Toolset">
              {skills.map(({ category, detail }) => (
                <div className="md-information-entry" key={category}><p>{category}</p><p className="md-secondary">{detail}</p></div>
              ))}
            </InformationRow>
            <InformationRow label="Field">
              <div className="md-field-note">
                <p>The band above is not a video. It is a GLSL simulation solving the 2D wave equation live. Point at or focus a work in the index and it becomes a wave source; its wavelength depends on the main technology it used. Move to another work before the ripples settle and the two overlap. Left alone, the works sound one at a time.</p>
                <p lang="ko" className="md-secondary">위쪽의 띠는 영상이 아니라 2차원 파동 방정식을 실시간으로 푸는 GLSL 시뮬레이션입니다. 인덱스의 작업에 포인터나 포커스를 두면 그 작업이 파원이 되어 울리고, 주로 쓴 기술에 따라 파장이 달라집니다. 앞선 울림이 가라앉기 전에 다음 작업으로 옮기면 두 파동이 겹칩니다. 가만히 두면 작업들이 차례로 하나씩 울립니다.</p>
              </div>
            </InformationRow>
            <InformationRow label="Contact">
              <ul className="md-contact md-running">
                {contacts.map(({ label, href, external }) => (
                  <li key={href}><a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>{label}</a></li>
                ))}
              </ul>
            </InformationRow>
          </div>
        </section>
      </main>
      <footer className="md-edge md-footer">© {new Date().getFullYear()} Taeyang Yoo</footer>
    </Portfolio>
  );
}
