import type { CSSProperties } from "react";
import { getFieldSource } from "@/data/field";
import { publicWorks } from "@/data/works";
import FieldCanvas from "./field-canvas";

export function Band() {
  return (
    <div className="md-band">
      <div className="md-still" aria-hidden="true">
        {publicWorks.slice(0, 3).map((work) => {
          const { x, y, wavelength } = getFieldSource(work);
          const style = {
            "--source-x": `${x * 100}%`,
            "--source-y": `${y * 100}%`,
            "--ring-period": `${wavelength * 1.1}px`,
          } as CSSProperties;
          return <div key={work.slug} className="md-still-source" style={style} />;
        })}
      </div>
      <FieldCanvas />
      <div className="md-statement md-display">
        <p>예술과 기술을 잇고, 시스템으로 생각합니다.</p>
        <p lang="en" className="md-secondary">Connecting art and technology — thinking in systems.</p>
      </div>
    </div>
  );
}
