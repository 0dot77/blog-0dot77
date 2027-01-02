import Link from "next/link";

export default function NotFound() {
  return (
    <main className="archive">
      <header className="page-title">
        <h1>404</h1>
        <p>페이지를 찾을 수 없습니다.</p>
        <Link href="/">← Taeyang Yoo</Link>
      </header>
    </main>
  );
}
