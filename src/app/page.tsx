import { getBlogEntries } from "@/lib/blog-feed";
import Portfolio from "@/components/Portfolio";
import styles from "./home.module.css";

import WorkIndex from "@/components/WorkIndex";
import { skills } from "@/data/works";

const lectures = [
  { title: "Digital Media Visual 1-2 (BFA)", org: "Korea National University of Arts", period: "2026 —" },
  { title: "Stage Design (BFA)", org: "Korea National University of Arts", period: "2025 —" },
  { title: "Performing Arts Industries & Media (MFA)", org: "Korea National University of Arts", period: "2024 —" },
  { title: "Stage Design (MFA)", org: "Korea National University of Arts", period: "2024 —" },
];

const workshops = [
  { title: "미디어스케이핑 멘토", org: "업스케일링 성남", period: "2026.02 — 2026.05" },
  { title: "크리에이티브 코딩 멘토", org: "업스케일링 성남", period: "2025.02 — 2025.05" },
];

export default function Home() {
  const experiments = getBlogEntries("ko").flatMap(({ series, media, slug, title, date }) => {
    if (series?.key !== "daily-immersive") return [];
    const first = media[0];
    const src = first?.type === "image" ? first.src : first?.poster;
    return src ? [{ slug, title, date, src }] : [];
  });

  return (
    <main className={styles.home} id="info">
      <Portfolio experiments={experiments}>
        <WorkIndex />
      </Portfolio>

      <section id="teaching" className={styles.about}>
        <h2>Teaching</h2>
        <div>
          <p>Digital media, stage design<br />&amp; creative coding</p>
          <p>한국예술종합학교에서 디지털 미디어와 무대 디자인을 가르칩니다. 성남에서는 크리에이티브 코딩과 미디어스케이핑 프로젝트의 멘토로 참여했습니다.</p>
          <h3>Courses</h3>
          {lectures.map(({ title, org, period }) => (
            <div className={styles.course} key={title}>
              <strong>{title}</strong><span>{org}</span><time>{period}</time>
            </div>
          ))}
          <h3>Workshops &amp; Mentoring</h3>
          {workshops.map(({ title, org, period }) => (
            <div className={styles.course} key={title}>
              <strong>{title}</strong><span>{org}</span><time>{period}</time>
            </div>
          ))}
        </div>
      </section>
      <section id="practice" className={styles.about}>
        <h2>Background</h2>
        <div>
          <p>Creative technology</p>
          <p>공연과 전시에서 움직임과 소리를 실시간 영상으로 연결하고, XR 환경에서 여러 관객이 함께 참여할 수 있는 시스템을 개발합니다.</p>
          <h3>Education</h3>
          <div><strong>Korea National University of Arts</strong>
            <span>Multimedia (MFA) · 2023 — 2027.02 졸업 예정</span>
            <span>Korean Traditional Arts Theory · 2017 — 2022</span>
          </div>
          <h3>Tools</h3>
          {skills.map(({category, detail}) => (
            <div key={category}><strong>{category}</strong><span>{detail}</span></div>
          ))}
        </div>
      </section>
    </main>
  );
}
