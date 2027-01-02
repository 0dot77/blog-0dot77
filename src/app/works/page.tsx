import WorkIndex from "@/components/WorkIndex";
import styles from "../home.module.css";

export const metadata = { title: "Works — Taeyang Yoo" };

export default function WorksPage() {
  return (
    <main className={styles.home} id="index">
      <header className="page-title"><h1>Works</h1></header>
      <WorkIndex />
    </main>
  );
}
