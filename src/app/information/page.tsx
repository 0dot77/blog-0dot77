import type { Metadata } from "next";
import { contacts } from "@/data/works";

export const metadata: Metadata = { title: "Information — 0dot77" };

export default function InformationPage() {
  return (
    <main className="reading" id="information">
      <h1>Taeyang Yoo</h1>
      <p>Creative Technologist &amp; Educator</p>
      <div className="prose">
        <p>전시·공연·교육에 들어갈 XR을 함께 만듭니다. 협업과 강의 문의는 메일로 보내 주세요.</p>
        <p lang="en">I build XR for exhibitions, performances and education. For collaborations and talks, email me.</p>
        <address className="flex flex-wrap gap-5 not-italic">
          {contacts.map(({ label, href, external }) => (
            <a key={href} href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
              {label}
            </a>
          ))}
        </address>
      </div>
    </main>
  );
}
