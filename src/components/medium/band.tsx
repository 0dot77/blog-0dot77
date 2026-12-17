import type { CSSProperties } from "react";
import { getFieldSource } from "@/data/field";
import { publicWorks } from "@/data/works";
import FieldCanvas from "./field-canvas";

export function Band({ thin = false }: { thin?: boolean } = {}) {
  const works = publicWorks.slice(0, 3);
  return (
    <>
      {!thin && <FieldCanvas />}
      <div className={thin ? "md-band md-band-thin" : "md-band"}>
        <div className="md-still" aria-hidden="true">
          {works.map((work) => {
            const { x, y, wavelength } = getFieldSource(work);
            const style = {
              "--source-x": `${x * 100}%`,
              "--source-y": `${y * 100}%`,
              "--ring-period": `${wavelength * 1.1}px`,
            } as CSSProperties;
            return <div key={work.slug} className="md-still-source" style={style} />;
          })}
        </div>
        {thin && <FieldCanvas sources={works.map(getFieldSource)} />}
        {thin ? <div className="md-statement" aria-hidden="true" /> : (
          <div className="md-statement md-display">
            <p lang="en">Technical Director</p>
            <p>교육과 프로토타이핑을 통해 기술의 경험을 설계합니다.</p>
            <p lang="en" className="md-secondary">I make tools for artists. I make art with tools.</p>
          </div>
        )}
      </div>
    </>
  );
}
