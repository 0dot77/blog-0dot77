import FieldCanvas from "@/components/medium/field-canvas";
import { PortfolioNav } from "@/components/medium/portfolio";
import { getFieldSource } from "@/data/field";
import { publicWorks } from "@/data/works";

export default function Home() {
  return (
    <main className="md md-home">
      <FieldCanvas sources={publicWorks.map(getFieldSource)} />
      <div className="md-signature">
        <h1>Taeyang Yoo</h1>
        <p>Technical Director<small lang="ko">유태양　테크니컬 디렉터</small></p>
      </div>
      <PortfolioNav />
    </main>
  );
}
