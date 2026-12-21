import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KoreanNames } from "@/components/medium/korean-names";
import { Portfolio } from "@/components/medium/portfolio";
import { workImages } from "@/data/work-images";
import { fields, getConnectedWorks, getWorkFields, publicWorks } from "@/data/works";
import { english, hasHangul } from "@/lib/english";

type WorkPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publicWorks.map(({ slug }) => ({ slug }));
}

function getPublicWork(slug: string) {
  const work = publicWorks.find((entry) => entry.slug === slug);
  if (!work) notFound();
  return work;
}

export async function generateMetadata({ params }: WorkPageProps): Promise<Metadata> {
  const work = getPublicWork((await params).slug);
  const title = `${work.title} — 0dot77`;
  const cover = workImages[work.slug]?.[0];
  return {
    title,
    // A page-level openGraph replaces the layout's, so repeat the shared fields.
    ...(cover && {
      openGraph: {
        title,
        url: `/works/${work.slug}`,
        siteName: "0dot77",
        locale: "en_US",
        type: "website",
        images: [{ url: cover.src, width: cover.width, height: cover.height }],
      },
    }),
  };
}

export default async function WorkPage({ params }: WorkPageProps) {
  const work = getPublicWork((await params).slug);

  const workFields = getWorkFields(work);
  const connected = getConnectedWorks(work);
  const images = workImages[work.slug] ?? [];
  const index = publicWorks.indexOf(work);
  const previous = index > 0 ? publicWorks[index - 1] : undefined;
  const next = index >= 0 ? publicWorks[index + 1] : undefined;
  const facts = [
    [work.period ? "Date" : "Year", work.period ? english(work.period) : work.year],
    ["Form", english(work.form, work.en?.form)],
    ["Venue", english(work.venue, work.en?.venue)],
    ["Role", english(work.role, work.en?.role)],
    ["With", english(work.collaborators, work.en?.collaborators)],
    ["Scale", english(work.scale, work.en?.scale)],
    ["Tech", english(work.tech.join(", "))],
    ["Fields", workFields.length > 0 && (
      <ul>
        {workFields.map((id) => (
          <li key={id}>{fields[id].label}</li>
        ))}
      </ul>
    )],
    ["Note", english(work.note, work.en?.note)],
  ] as const;
  const links = work.links?.flatMap(({ label, href }, index) => {
    const text = english(label, work.en?.links?.[index]);
    return text ? [{ text, href }] : [];
  });

  return (
    <Portfolio>
      <main className="md-edge">
        <div className="md-work-summary md-text-grid">
          <div className="md-work-intro">
            <h1 className="md-display" lang={hasHangul(work.title) ? "ko" : undefined}>{work.title}</h1>
            {(["context", "description"] as const).map((field) => {
              const original = work[field];
              const text = english(original, work.en?.[field]);
              return text && (
                <div key={field}>
                  <p><KoreanNames text={text} /></p>
                  {original && hasHangul(original) && original !== text && <p className="md-secondary" lang="ko">{original}</p>}
                </div>
              );
            })}
            {links && links.length > 0 && (
              <ul className="md-running">
                {links.map(({ text, href }) => (
                  <li key={href}>
                    {href.startsWith("/") ? <Link href={href}><span><KoreanNames text={text} /></span></Link> : (
                      <a href={href} target="_blank" rel="noopener noreferrer"><span><KoreanNames text={text} /></span></a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {facts.some(([, value]) => value) && (
            <dl className="md-work-meta">
              {facts.map(([label, value]) => value ? (
                <div key={label}><dt className="md-secondary">{label}</dt><dd>{typeof value === "string" ? <KoreanNames text={value} /> : value}</dd></div>
              ) : null)}
            </dl>
          )}
        </div>
        {images.length > 0 && (
          <section className="md-work-gallery" aria-label="Photos">
            {images.map(({ src, width, height, credit }, index) => (
              <figure key={src} className={index === 0 ? "md-work-cover" : undefined}>
                <Image
                  src={src}
                  width={width}
                  height={height}
                  alt={`${work.title} — photo ${index + 1} of ${images.length}`}
                  sizes={index === 0 ? "100vw" : "(width < 768px) 100vw, (width < 1280px) 50vw, 33vw"}
                  priority={index === 0}
                />
                {credit && <figcaption className="md-small">{credit}</figcaption>}
              </figure>
            ))}
          </section>
        )}
        {connected.length > 0 && (
          <section className="md-connected">
            <h2>Connected works <span className="md-small" lang="ko">같은 기술을 쓴 작업</span></h2>
            <ul>
              {connected.map(({ slug, year, title }) => (
                <li key={slug}><Link href={`/works/${slug}`} lang={hasHangul(title) ? "ko" : undefined}>{title}</Link> <span className="md-small">{year}</span></li>
              ))}
            </ul>
          </section>
        )}
        <nav className="md-work-nav md-running" aria-label="Works">
          {previous && <div><p className="md-small">Previous work</p><Link href={`/works/${previous.slug}`} lang={hasHangul(previous.title) ? "ko" : undefined}>{previous.title}</Link></div>}
          {next && <div><p className="md-small">Next work</p><Link href={`/works/${next.slug}`} lang={hasHangul(next.title) ? "ko" : undefined}>{next.title}</Link></div>}
          <Link href="/works">All works</Link>
        </nav>
      </main>
    </Portfolio>
  );
}
