import { techGroups, type Work } from "./works";

export type FieldSource = {
  x: number;
  y: number;
  wavelength: number;
};

const wavelengths = {
  web: 9,
  touchdesigner: 11,
  physical: 13,
  unity: 15,
  other: 16,
  "xr-sdk": 19,
  "ai-tech": 24,
};

export function hash01(value: string) {
  let hash = 0x811c9dc5;
  for (const character of new TextEncoder().encode(value)) {
    hash = Math.imul(hash ^ character, 0x01000193);
  }
  return (hash >>> 0) / 0x100000000;
}

export function getFieldSource({ slug, tech }: Work): FieldSource {
  const groups = tech.map((name) => techGroups.find(({ match }) => match.test(name))?.id ?? "other");
  const voice = groups.find((group) => group !== "unity" && group !== "other") ??
    (groups.includes("unity") ? "unity" : "other");

  return {
    x: 0.08 + 0.84 * hash01(slug + ":x"),
    y: 0.14 + 0.44 * hash01(slug + ":y"),
    wavelength: wavelengths[voice],
  };
}
