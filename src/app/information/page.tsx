import type { Metadata } from "next";
import { Band } from "@/components/medium/band";
import { Portfolio } from "@/components/medium/portfolio";
import { contacts } from "@/data/works";

export const metadata: Metadata = { title: "Information — 0dot77" };

export default function InformationPage() {
  return (
    <Portfolio current="information">
      <main>
        <Band />
        <div className="md-edge" id="information">
          <h1>Information</h1>
          <div className="md-information-intro">
            <p>Taeyang Yoo, Technical Director</p>
            <p className="md-display">I make tools for artists. I make art with tools.</p>
            <div lang="ko">
              <p>유태양, 테크니컬 디렉터</p>
              <p>작가들을 위한 도구를 만듭니다. 도구로 예술 작업을 합니다.</p>
              <p>전시·공연·교육에 들어갈 XR을 함께 만듭니다. 협업과 강의 문의는 메일로 보내 주세요.</p>
              <p lang="en">I build XR for exhibitions, performances and education. For collaborations and talks, email me.</p>
            </div>
            <address className="md-contact">
              {contacts.map(({ label, href, external }) => (
                <a key={href} href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
                  {label}
                </a>
              ))}
            </address>
          </div>
        </div>
      </main>
    </Portfolio>
  );
}
