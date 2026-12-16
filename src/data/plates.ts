import type { CSSProperties } from "react";
import { techGroups, type Work } from "./works";

const sourceColors = {
  unity: "#f2f4ff",
  touchdesigner: "#ffc47a",
  "xr-sdk": "#7f9bff",
  "ai-tech": "#d9a6ff",
  web: "#8ef0d2",
  physical: "#ff9478",
  other: "#bdbdbd",
};

export function techKey(tech: string) {
  return tech.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function hash01(value: string) {
  let hash = 0x811c9dc5;
  for (const character of new TextEncoder().encode(value)) {
    hash = Math.imul(hash ^ character, 0x01000193);
  }
  return (hash >>> 0) / 0x100000000;
}

export function techColor(tech: string) {
  const group = techGroups.find(({ match }) => match.test(tech));
  return sourceColors[group?.id ?? "other"];
}

export function getPlateLegend() {
  return [
    ...techGroups.map(({ id, label }) => ({ label, color: sourceColors[id] })),
    { label: "기타", color: sourceColors.other },
  ];
}

const tau = 2 * Math.PI;

export function getPlate(work: Work) {
  const { slug, tech } = work;
  const sources = tech.slice(0, 8).map((name) => {
    const key = techKey(name);
    const angle = tau * hash01(key + ":a");
    const radius = 0.30 + 0.55 * hash01(key + ":r");
    return {
      x: 1.25 * radius * Math.cos(angle),
      y: 0.80 * radius * Math.sin(angle),
      k: 16 + 20 * hash01(key + ":k"),
      phase: tau * hash01(slug + ":" + key),
      color: techColor(name),
    };
  });
  return {
    slug,
    empty: tech.length === 0,
    sources,
    view: {
      rotation: (hash01(slug + ":rot") - 0.5) * 0.35,
      x: (hash01(slug + ":ox") - 0.5) * 0.3,
      y: (hash01(slug + ":oy") - 0.5) * 0.2,
      zoom: 0.92 + 0.2 * hash01(slug + ":z"),
    },
  };
}

export type PlateData = ReturnType<typeof getPlate>;

export function plateFallbackStyle({ sources, view }: PlateData): CSSProperties {
  const cos = Math.cos(view.rotation);
  const sin = Math.sin(view.rotation);
  return {
    backgroundColor: "#000000",
    backgroundBlendMode: "screen",
    backgroundImage: sources.slice(0, 4).map((source) => {
      const x = source.x - view.x;
      const y = source.y - view.y;
      const left = 50 + (cos * x + sin * y) * view.zoom * 100 / 3;
      const top = 50 - (cos * y - sin * x) * view.zoom * 50;
      const period = Math.PI / source.k * view.zoom * 100 / 3;
      const offset = -(source.phase % Math.PI) / Math.PI;
      const stop = (fraction: number) => `${((offset + fraction) * period).toFixed(3)}cqw`;
      const color = source.color;
      return `repeating-radial-gradient(circle at ${left.toFixed(2)}% ${top.toFixed(2)}%, transparent ${stop(0)}, ${color}12 ${stop(0.31)}, ${color}28 ${stop(0.49)}, ${color}0a ${stop(0.69)}, transparent ${stop(0.87)} ${stop(1)})`;
    }).join(", "),
  };
}
