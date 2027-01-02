import Link from "next/link";
import { publicWorks } from "@/data/works";
import styles from "@/app/home.module.css";

export default function WorkIndex() {
  const years = Object.groupBy(publicWorks, work => work.year ?? "—");
  return Object.entries(years).reverse().map(([year, projects]) => (
    <section className={styles.year} key={year}>
      <h3>{year}</h3>
      <div>
        {projects?.map(({ slug, title, role, tech, form }) => (
          <Link className={styles.entry} key={slug} href={`/works/${slug}`}>
            <strong>{title} ↗</strong>
            <span>{role}</span>
            <span>{tech.join(", ") || form}</span>
          </Link>
        ))}
      </div>
    </section>
  ));
}
