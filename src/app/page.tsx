import Link from "next/link";
import type { ReactNode } from "react";
import { Portfolio, Swatch, WorkLink, WorkTile } from "@/components/cargo/portfolio";
import { getPlateLegend } from "@/data/plates";
import { collection, contacts, education, fields, lectures, skills, tdCli, workshops, works, type Work } from "@/data/works";

function InformationRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="cg-information-row">
      <h3>{label}</h3>
      <div className="cg-information-content">{children}</div>
    </div>
  );
}

export default function Home() {
  const years = new Map<Work["year"], Work[]>();
  for (const work of works) {
    const group = years.get(work.year);
    if (group) group.push(work);
    else years.set(work.year, [work]);
  }

  return (
    <Portfolio home>
      <main className="cg-edge">
        <div className="cg-intro cg-text-grid">
          <div className="cg-statement">
            <p className="cg-korean">예술과 기술을 잇고, 시스템으로 생각합니다.</p>
            <p lang="en">Connecting art and technology — thinking in systems.</p>
          </div>
          <p className="cg-tagline" lang="en">I make tools for artists.<br />I make art with tools.</p>
          <ul className="cg-fields">
            {Object.values(fields).map(({ label, korean }) => (
              <li key={label}><span lang="en">{label}</span><span className="cg-korean cg-secondary">{korean}</span></li>
            ))}
          </ul>
        </div>

        <section className="cg-tiles" id="works" aria-label="Works">
          {works.map((work) => <WorkTile key={work.slug} work={work} />)}
        </section>

        <section className="cg-section cg-text-grid" id="index" aria-labelledby="cg-index-title">
          <h2 className="cg-section-title" id="cg-index-title">Index</h2>
          <div className="cg-index">
            {[...years].map(([year, group]) => (
              <div className="cg-year-group" key={year ?? "undated"}>
                {group.map((work, i) => (
                  <div className="cg-index-row" key={work.slug}>
                    <span className={i === 0 ? "cg-index-year" : "cg-index-year cg-year-repeat"}>{year ?? "—"}</span>
                    <div className="cg-index-work">
                      <WorkLink work={work} />
                      {work.note && <p className="cg-small">{work.note}</p>}
                    </div>
                    <p className="cg-index-role">{work.role ?? "—"}</p>
                    <p className="cg-index-tech cg-secondary">{work.tech.join(", ") || "—"}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section className="cg-section cg-text-grid" id="information" aria-labelledby="cg-information-title">
          <h2 className="cg-section-title" id="cg-information-title">Information</h2>
          <div className="cg-information">
            {([["Teaching", lectures], ["Workshops", workshops]] as const).map(([label, entries]) => (
              <InformationRow key={label} label={label}>
                {entries.map(({ title, org, period }) => (
                  <div className="cg-information-entry" key={title}>
                    <p>{title}</p><p>{org}</p><p className="cg-secondary">{period}</p>
                  </div>
                ))}
              </InformationRow>
            ))}
            <InformationRow label="Education">
              {education.map(({ title, detail }) => (
                <div className="cg-information-entry" key={detail}><p>{title}</p><p className="cg-secondary">{detail}</p></div>
              ))}
            </InformationRow>
            <InformationRow label="Tools for artists">
              <div className="cg-information-entry cg-running">
                <p><a href={tdCli.href} target="_blank" rel="noopener noreferrer">{tdCli.label}</a></p>
                <p>{tdCli.description}</p>
                <p><Link href={tdCli.writeup}>작업 노트</Link></p>
              </div>
              <div className="cg-information-entry cg-running">
                <p><Link href={collection.href}>{collection.label}</Link></p>
                <p>{collection.description}</p>
              </div>
            </InformationRow>
            <InformationRow label="Toolset">
              {skills.map(({ category, detail }) => (
                <div className="cg-information-entry" key={category}><p>{category}</p><p className="cg-secondary">{detail}</p></div>
              ))}
            </InformationRow>
            <InformationRow label="Images">
              <div className="cg-image-note">
                <p className="cg-korean">이 사이트의 이미지는 사진이 아니라 GLSL로 실시간 계산한 간섭무늬입니다. 작업에 쓰인 기술 하나하나가 파원이 되고, 같은 기술을 쓴 작업은 같은 파원을 공유합니다. 기술 정보가 없는 작업은 빈 프레임으로 남겨 두었습니다.</p>
                <p lang="en" className="cg-secondary">The images here are not photographs. Each is an interference pattern computed live in GLSL: every technology used in a work is a wave source, and works that share a technology share that source. Works with no confirmed technology stay as empty frames.</p>
                <ul className="cg-swatches">
                  {getPlateLegend().map((entry) => <li key={entry.label}><Swatch {...entry} /></li>)}
                </ul>
              </div>
            </InformationRow>
            <InformationRow label="Contact">
              <ul className="cg-contact cg-running">
                {contacts.map(({ label, href, external }) => (
                  <li key={href}><a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>{label}</a></li>
                ))}
              </ul>
            </InformationRow>
          </div>
        </section>
      </main>
      <footer className="cg-edge cg-footer">© {new Date().getFullYear()} Taeyang Yoo</footer>
    </Portfolio>
  );
}
