import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Band } from "@/components/medium/band";
import { KoreanNames } from "@/components/medium/korean-names";
import { Portfolio } from "@/components/medium/portfolio";
import { collection, contacts, fields, skills, tdCli, teaching } from "@/data/works";
import { english } from "@/lib/english";

export const metadata: Metadata = { title: "Information — 0dot77" };

function InformationRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="md-information-row">
      <h2>{label}</h2>
      <div className="md-information-content">{children}</div>
    </div>
  );
}

export default function InformationPage() {
  const englishTeaching = teaching.flatMap(({ title, org, period, audience, en }) => {
    const englishTitle = english(title, en?.title);
    return englishTitle ? [{
      title: englishTitle,
      org: english(org, en?.org),
      period: english(period, en?.period),
      audience: english(audience, en?.audience),
    }] : [];
  });

  return (
    <Portfolio current="information">
      <main>
        <Band />
        <div className="md-edge md-section md-text-grid" id="information">
          <h1 className="md-section-title">Information</h1>
          <div className="md-information">
            <div className="md-information-intro">
              <p>Taeyang Yoo, Technical Director</p>
              <p className="md-display">I make tools for artists. I make art with tools.</p>
              <div className="md-secondary" lang="ko">
                <p>유태양, 테크니컬 디렉터</p>
                <p>교육과 프로토타이핑을 통해 기술의 경험을 설계합니다.</p>
              </div>
              <ul className="md-contact md-running">
                {contacts.map(({ label, href, external }) => (
                  <li key={href}><a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>{label}</a></li>
                ))}
              </ul>
            </div>
            <InformationRow label="Practice">
              <ul className="md-fields">
                {Object.values(fields).map(({ label, korean }) => (
                  <li key={label}><span lang="en">{label}</span><span className="md-small" lang="ko">{korean}</span></li>
                ))}
              </ul>
            </InformationRow>
            <InformationRow label="Tools for artists">
              <div className="md-running">
                <p><a href={tdCli.href} target="_blank" rel="noopener noreferrer">{tdCli.label}</a></p>
                <p className="md-secondary">{tdCli.en.description}</p>
                <p><Link href={tdCli.writeup}>Work note</Link></p>
                <p><Link href={collection.href}>{collection.label}</Link></p>
                <p className="md-secondary">{collection.description}</p>
              </div>
            </InformationRow>
            <InformationRow label="Teaching">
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
          </div>
        </div>
      </main>
      <footer className="md-edge md-footer">© {new Date().getFullYear()} Taeyang Yoo</footer>
    </Portfolio>
  );
}
