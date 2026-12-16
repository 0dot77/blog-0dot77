"use client";

import { useEffect, useRef } from "react";
import type { PlateData } from "@/data/plates";
import { mountPlate } from "./plate-scheduler";

export default function PlateCanvas({ plate, cover }: { plate: PlateData; cover: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (ref.current) return mountPlate(ref.current, plate, cover);
  }, [plate, cover]);

  return <canvas ref={ref} className="cg-canvas" aria-hidden="true" />;
}
