import type { CSSProperties } from "react";
import { getFieldSource } from "@/data/field";
import { publicWorks } from "@/data/works";
import FieldCanvas from "./field-canvas";

export function Band({ index = false }: { index?: boolean } = {}) {
  const works = publicWorks.slice(0, 3);
  return (
    <>
      {index && <FieldCanvas />}
      <div className="md-band md-band-thin">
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
        {!index && <FieldCanvas sources={works.map(getFieldSource)} />}
        <div className="md-statement" aria-hidden="true" />
      </div>
    </>
  );
}
