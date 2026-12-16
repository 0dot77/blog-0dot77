import { techGroups, works, type Work } from "./works";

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

function fract(value: number) {
  return value - Math.floor(value);
}

export function getFieldSource(work: Work): FieldSource {
  const index = works.indexOf(work) + 1;
  const groups = work.tech.map((name) => techGroups.find(({ match }) => match.test(name))?.id ?? "other");
  const voice = groups.find((group) => group !== "unity" && group !== "other") ??
    (groups.includes("unity") ? "unity" : "other");

  return {
    x: 0.08 + 0.84 * fract(0.5 + 0.7548776662466927 * index),
    y: 0.14 + 0.44 * fract(0.5 + 0.5698402909980532 * index),
    wavelength: wavelengths[voice],
  };
}
