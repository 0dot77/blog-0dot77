import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plate } from "@/components/cargo/plate";
import { Portfolio, Status, Swatch, WorkLink, WorkTile } from "@/components/cargo/portfolio";
import { techColor } from "@/data/plates";
import { fields, getConnectedWorks, getWorkFields, works } from "@/data/works";

type WorkPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return works.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: WorkPageProps): Promise<Metadata> {
  const { slug } = await params;
  const work = works.find((entry) => entry.slug === slug);
  if (!work) notFound();
  return { title: `${work.title} — 0dot77` };
}

export default async function WorkPage({ params }: WorkPageProps) {
  const { slug } = await params;
  const index = works.findIndex((entry) => entry.slug === slug);
  const work = works[index];
  if (!work) notFound();

  const workFields = getWorkFields(work);
  const connected = getConnectedWorks(work);
  const description = work.description ?? (work.verified ? "설명 준비 중" : undefined);
  const previous = works[index - 1];
  const next = works[index + 1];

  return (
    <Portfolio>
      <main>
        <Plate work={work} cover />
        <div className="cg-edge">
          <div className="cg-work-summary cg-text-grid">
            <div className="cg-work-intro">
              <h1 className="cg-display cg-korean">{work.title}<Status work={work} /></h1>
              {description && <p className="cg-korean">{description}</p>}
              {work.links && (
                <ul className="cg-running cg-work-links">
                  {work.links.map(({ label, href }) => (
                    <li key={href}>
                      {href.startsWith("/") ? <Link href={href}>{label}</Link> : (
                        <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <dl className="cg-work-meta">
              <dt>Year</dt><dd>{work.year ?? "—"}</dd>
              <dt>Role</dt><dd>{work.role ?? "—"}</dd>
              <dt>Tech</dt>
              <dd>
                {work.tech.length ? (
                  <ul className="cg-swatches">
                    {work.tech.map((tech) => <li key={tech}><Swatch label={tech} color={techColor(tech)} /></li>)}
                  </ul>
                ) : "—"}
              </dd>
              <dt>Fields</dt>
              <dd>
                {workFields.length ? (
                  <ul>
                    {workFields.map((id) => (
                      <li key={id}>{fields[id].label} <span className="cg-korean cg-secondary cg-field-korean">{fields[id].korean}</span></li>
                    ))}
                  </ul>
                ) : "—"}
              </dd>
              {work.note && <><dt>Note</dt><dd>{work.note}</dd></>}
              {!work.verified && <><dt>TODO</dt><dd>{work.todo ?? "—"}</dd></>}
            </dl>
          </div>
          {connected.length > 0 && (
            <section className="cg-connected">
              <h2>Connected works <span className="cg-secondary cg-connected-korean">같은 기술을 쓴 작업</span></h2>
              <div className="cg-tiles cg-connected-tiles">
                {connected.map((entry) => <WorkTile work={entry} key={entry.slug} />)}
              </div>
            </section>
          )}
          <nav className="cg-work-nav cg-running">
            <div>{previous && <><p>이전 작업</p><WorkLink work={previous} /></>}</div>
            <div>{next && <><p>다음 작업</p><WorkLink work={next} /></>}</div>
            <Link href="/#works">모든 작업</Link>
          </nav>
        </div>
      </main>
    </Portfolio>
  );
}
