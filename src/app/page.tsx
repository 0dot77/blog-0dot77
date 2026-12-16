import Link from "next/link";
import type { ReactNode } from "react";
import { Band } from "@/components/medium/band";
import { Portfolio } from "@/components/medium/portfolio";
import { getFieldSource } from "@/data/field";
import { collection, contacts, education, fields, lectures, skills, tdCli, workshops, publicWorks, type Work } from "@/data/works";

function InformationRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="md-information-row">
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

  return (
    <Portfolio home>
      <main>
        <Band />
        <section className="md-edge md-section md-text-grid" id="index" aria-labelledby="md-index-title">
          <h2 className="md-section-title" id="md-index-title">Index</h2>
          <div className="md-index">
            {[...years].map(([year, group]) => (
              <div className="md-year-group" key={year ?? "undated"}>
                {group.map((work, i) => {
                  const { x, y, wavelength } = getFieldSource(work);
                  return (
                    <div className="md-index-row" key={work.slug}>
                      <span className={i === 0 ? "md-index-year" : "md-index-year md-year-repeat"}>{year}</span>
                      <div className="md-index-work">
                        <Link href={`/works/${work.slug}`} data-source={work.slug} data-fx={x} data-fy={y} data-fl={wavelength}>
                          {work.title}
                        </Link>
                        {work.note && <p className="md-small">{work.note}</p>}
                      </div>
                      <p className="md-index-role">{work.role}</p>
                      <p className="md-index-tech md-secondary">{work.tech.join(", ")}</p>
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
              <p lang="en">I make tools for artists. I make art with tools.</p>
              <ul className="md-fields">
                {Object.values(fields).map(({ label, korean }) => (
                  <li key={label}><span lang="en">{label}</span><span className="md-small">{korean}</span></li>
                ))}
              </ul>
            </InformationRow>
            {([["Teaching", lectures], ["Workshops", workshops]] as const).map(([label, entries]) => (
              <InformationRow key={label} label={label}>
                {entries.map(({ title, org, period }) => (
                  <div className="md-information-entry" key={title}>
                    <p>{title}</p><p>{org}</p><p className="md-secondary">{period}</p>
                  </div>
                ))}
              </InformationRow>
            ))}
            <InformationRow label="Education">
              {education.map(({ title, detail }) => (
                <div className="md-information-entry" key={detail}><p>{title}</p><p className="md-secondary">{detail}</p></div>
              ))}
            </InformationRow>
            <InformationRow label="Tools for artists">
              <div className="md-information-entry md-running">
                <p><a href={tdCli.href} target="_blank" rel="noopener noreferrer">{tdCli.label}</a></p>
                <p>{tdCli.description}</p>
                <p><Link href={tdCli.writeup}>작업 노트</Link></p>
              </div>
              <div className="md-information-entry md-running">
                <p><Link href={collection.href}>{collection.label}</Link></p>
                <p>{collection.description}</p>
              </div>
            </InformationRow>
            <InformationRow label="Toolset">
              {skills.map(({ category, detail }) => (
                <div className="md-information-entry" key={category}><p>{category}</p><p className="md-secondary">{detail}</p></div>
              ))}
            </InformationRow>
            <InformationRow label="Field">
              <div className="md-field-note">
                <p>위쪽의 띠는 영상이 아니라 2차원 파동 방정식을 실시간으로 푸는 GLSL 시뮬레이션입니다. 인덱스의 작업에 포인터나 포커스를 두면 그 작업이 파원이 되어 울리고, 주로 쓴 기술에 따라 파장이 달라집니다. 앞선 울림이 가라앉기 전에 다음 작업으로 옮기면 두 파동이 겹칩니다. 가만히 두면 작업들이 차례로 하나씩 울립니다.</p>
                <p lang="en" className="md-secondary">The band above is not a video. It is a GLSL simulation solving the 2D wave equation live. Point at or focus a work in the index and it becomes a wave source; its wavelength depends on the main technology it used. Move to another work before the ripples settle and the two overlap. Left alone, the works sound one at a time.</p>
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
