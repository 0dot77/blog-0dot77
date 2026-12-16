import { getPlate, plateFallbackStyle } from "@/data/plates";
import type { Work } from "@/data/works";
import PlateCanvas from "./plate-canvas";

export function Plate({ work, cover = false }: { work: Work; cover?: boolean }) {
  const plate = getPlate(work);
  return (
    <div className={`cg-plate${cover ? " cg-cover" : ""}${plate.empty ? " cg-empty" : ""}`}>
      {plate.empty ? (
        <span className="cg-small">기술 정보 확인 필요</span>
      ) : (
        <>
          <div className="cg-fallback" style={plateFallbackStyle(plate)} aria-hidden="true" />
          <PlateCanvas plate={plate} cover={cover} />
        </>
      )}
    </div>
  );
}
