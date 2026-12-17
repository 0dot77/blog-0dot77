import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Portfolio } from "@/components/medium/portfolio";
import { fields, getConnectedWorks, getWorkFields, publicWorks, works } from "@/data/works";

type WorkPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return works.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: WorkPageProps): Promise<Metadata> {
  const { slug } = await params;
  const work = works.find((entry) => entry.slug === slug);
  if (!work) notFound();
  return {
    title: `${work.title} — 0dot77`,
    ...(!work.verified && { robots: { index: false, follow: false } }),
  };
}

export default async function WorkPage({ params }: WorkPageProps) {
  const { slug } = await params;
  const work = works.find((entry) => entry.slug === slug);
  if (!work) notFound();

  const workFields = work.verified ? getWorkFields(work) : [];
  const connected = work.verified ? getConnectedWorks(work) : [];
  const index = publicWorks.indexOf(work);
  const previous = index > 0 ? publicWorks[index - 1] : undefined;
  const next = index >= 0 ? publicWorks[index + 1] : undefined;
  const facts = [
    [work.period ? "Date" : "Year", work.period ?? work.year],
    ["Form", work.form],
    ["Venue", work.venue],
    ["Role", work.role],
    ["With", work.collaborators],
    ["Scale", work.scale],
    ["Tech", work.tech.join(", ")],
    ["Fields", workFields.length > 0 && (
      <ul>
        {workFields.map((id) => (
          <li key={id}>{fields[id].label} <span className="md-small">{fields[id].korean}</span></li>
        ))}
      </ul>
    )],
    ["Note", work.note],
  ] as const;

  return (
    <Portfolio>
      <main className="md-edge">
        <div className="md-work-summary md-text-grid">
          <div className="md-work-intro">
            <h1 className="md-display">{work.title}</h1>
            {work.context && <p>{work.context}</p>}
            {work.description && <p>{work.description}</p>}
            {work.links && (
              <ul className="md-running">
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
          {facts.some(([, value]) => value) && (
            <dl className="md-work-meta">
              {facts.map(([label, value]) => value ? (
                <div key={label}><dt className="md-secondary">{label}</dt><dd>{value}</dd></div>
              ) : null)}
            </dl>
          )}
        </div>
        {connected.length > 0 && (
          <section className="md-connected">
            <h2>Connected works <span className="md-small">같은 기술을 쓴 작업</span></h2>
            <ul>
              {connected.map(({ slug, year, title }) => (
                <li key={slug}><Link href={`/works/${slug}`}>{title}</Link> <span className="md-small">{year}</span></li>
              ))}
            </ul>
          </section>
        )}
        <nav className="md-work-nav md-running" aria-label="작업">
          {previous && <div><p className="md-small">이전 작업</p><Link href={`/works/${previous.slug}`}>{previous.title}</Link></div>}
          {next && <div><p className="md-small">다음 작업</p><Link href={`/works/${next.slug}`}>{next.title}</Link></div>}
          <Link href="/#index">모든 작업</Link>
        </nav>
      </main>
    </Portfolio>
  );
}
