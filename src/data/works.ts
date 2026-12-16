// To add a work, append one object to the works array.
// Fields, connections, field sources, the sitemap, and /works/[slug] are derived from it.
// For unconfirmed facts, set verified: false and describe what needs checking in todo.

export function techKey(tech: string) {
  return tech.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export const fields = {
  ai: { label: "Media Art × AI", korean: "미디어아트 × AI" },
  xr: { label: "XR · Interactive", korean: "VR·MR·XR · 인터랙티브" },
  direction: { label: "Technical Direction", korean: "테크니컬 디렉팅" },
  tools: { label: "Tools for Artists", korean: "아티스트를 위한 도구" },
  teaching: { label: "Teaching", korean: "한국예술종합학교 강의" },
} as const;

export type Field = keyof typeof fields;
export const fieldIds = Object.keys(fields) as Field[];

export interface Work {
  slug: string;
  title: string;
  year: number | null;
  role: string | null;
  tech: string[];
  note?: string;
  description?: string;
  links?: { label: string; href: string }[];
  verified: boolean;
  todo?: string;
  featured?: boolean;
}

export const works: Work[] = [
  {
    slug: "so-moon", title: "소문 (So-Moon)", year: 2026, role: null,
    tech: ["Meta Quest MR/VR", "Rail", "Walkman"],
    note: "K-Arts 졸업작품 · 심사 2026-12-21",
    verified: false, featured: true, todo: "brief 기반 — 역할·설명·크레딧 확인 필요",
  },
  { slug: "imagine-your-heart", year: 2026, title: "Imagine Your Heart", role: "Mentor, Technical Director", tech: ["Unity", "MetaSDK", "Blender", "AI"], verified: true, featured: true },
  { slug: "harmonic-nostalgia", year: 2025, title: "Harmonic Nostalgia", role: "Technical Director", tech: ["Unity", "MetaSDK", "VFXGraph"], verified: true, featured: true },
  { slug: "moonnoowmoon", year: 2025, title: "문문문 : MOONNOOWMOON", role: "Technical Director", tech: ["Unity", "Multiplay", "MetaSDK"], verified: true,
    description: "HMD 12대를 연결한 장소 기반 멀티플레이, 관객 참여형 무용 퍼포먼스.",
    links: [{ label: "작업 노트 — 암묵지에 대한 생각", href: "/blog/ko/tacit_knowledge" }], featured: true },
  { slug: "trpg-2025", year: 2025, title: "TRPG : TRPG", role: "Technical Director", tech: ["Unity", "Touchdesigner", "Stream Diffusion AI"], verified: true, featured: true },
  { slug: "pwp-2025", year: 2025, title: "P.W.P (Pigeon Want Peace)", role: "Technical Director", tech: ["Unity", "C#", "OSC", "Arduino"], verified: true, featured: true },
  { slug: "the-cafe", year: 2025, title: "The Cafe", role: "Technical Director", tech: ["Unity", "LiDAR Scanning", "MetaSDK"], verified: true, featured: true },
  { slug: "xr-musical-muneul-neomeo", year: 2025, title: "XR 뮤지컬, 문을 넘어", role: "XR Developer", tech: ["Unity", "Meta SDK", "Spatial Anchor"], verified: true },
  { slug: "kitty-phone", year: 2025, title: "The Secret Messages From Kitty Phone", role: "Technical Director", tech: ["Unity", "VRChat", "VRC SDK"], verified: true },
  { slug: "a-person-inside-the-box", year: 2024, title: "A Person Inside The Box", role: "XR Developer", tech: ["Unity", "Meta SDK"], verified: true },
  { slug: "trpg-2024", year: 2024, title: "TRPG:TRPG", role: "Interactive Developer", tech: ["Unity", "Touchdesigner", "StreamDiffusion AI"], verified: true },
  { slug: "bloom-bloom-bash", year: 2024, title: "Bloom Bloom Bash!", role: "Interactive Developer", tech: ["Touchdesigner", "GLSL", "Azure Kinect"], verified: true },
  { slug: "kncdc-dance-tech-lab", year: 2024, title: "국립현대무용단 무용기술랩", role: "XR Developer", tech: ["Unity", "Meta SDK", "Azure Kinect"], verified: true },
  { slug: "mixmate-hati", year: 2024, title: "Mixmate : Hati", role: "Unity XR Developer", tech: ["Unity", "Meta SDK", "Gesture Recognition"], verified: true },
  { slug: "mixmate", year: 2024, title: "Mixmate", role: "Unity & Network Developer", tech: ["Unity", "Photon Fusion"], verified: true },
  { slug: "pwp-2023", year: 2023, title: "PWP : Pigeon Want Peace", role: "Director & Unity Developer", tech: ["Unity", "Arduino"], verified: true },
  { slug: "jaeraeak-jongmyo", year: 2023, title: "재래악 = 종묘", role: "Video Designer", tech: ["Touchdesigner"], verified: true },
  { slug: "ankle", year: 2023, title: "발목 (Ankle)", role: "Interactive Developer", tech: ["Touchdesigner", "Midi-OSC"], verified: true },
  { slug: "futurelab-meta", year: 2023, title: "Futurelab Meta", role: "Interactive Web Developer", tech: ["React", "Three.js", "WebGL", "WebSocket"], verified: true },
  { slug: "hustle", year: 2022, title: "야단법석 Hustle", role: "Unity & Web Developer", tech: ["Unity", "WebGL"], note: "Ars Electronica", verified: true },
  { slug: "persona-l", year: 2022, title: "Persona L", role: "Web Developer", tech: ["HTML/CSS", "JavaScript"], note: "Ars Electronica", verified: true },
  { slug: "inside-the-lumi-cube", year: 2022, title: "Inside the Lumi Cube", role: "Web Developer", tech: ["HTML/CSS", "JavaScript"], note: "Ars Electronica", verified: true },
  { slug: "mistake", year: 2022, title: "실수 Mistake", role: "Interactive Developer", tech: ["TouchDesigner", "Audio Reactive"], verified: true },
  { slug: "gongmyeong-jungyong", year: 2022, title: "공명 : 중용", role: "Interactive Developer", tech: ["Touchdesigner", "Deep Learning", "EEG"], verified: true },
  {
    slug: "immersive-performance", title: "이머시브 퍼포먼스", year: null, role: null, tech: [],
    verified: false, featured: true, todo: "제목·연도·역할 확인 필요 (문문문과 같은 작업인지 확인)",
  },
  {
    slug: "doldoldol", title: "돌돌돌 (doldoldol)", year: null, role: null, tech: ["VR"],
    verified: false, featured: true, todo: "연도·역할·설명 확인 필요",
  },
  {
    slug: "heg", title: "H-E-G", year: null, role: null, tech: [],
    verified: false, featured: true, todo: "형식·연도·역할 확인 필요",
  },
];

export const publicWorks = works.filter((work) => work.verified);

const featuredOrder = [
  "so-moon",
  "moonnoowmoon",
  "immersive-performance",
  "doldoldol",
  "heg",
  "harmonic-nostalgia",
  "imagine-your-heart",
  "trpg-2025",
  "pwp-2025",
  "the-cafe",
];

function featuredRank(slug: string) {
  const index = featuredOrder.indexOf(slug);
  return index === -1 ? featuredOrder.length : index;
}

export const featuredWorks = works
  .filter((work) => work.featured)
  .sort((a, b) => featuredRank(a.slug) - featuredRank(b.slug));

const aiTech = /\bAI\b|Diffusion|Deep Learning/i;
const xrTech = /Meta ?SDK|VRChat|VRC SDK|Spatial Anchor|VR|MR/i;
const interactiveTech = /Touchdesigner|Arduino|OSC|Kinect|EEG|LiDAR|GLSL|Audio Reactive|Midi|React|Three\.js|WebGL|HTML|JavaScript/i;

export function getWorkFields(work: Work): Field[] {
  const result: Field[] = [];
  if (work.tech.some((tech) => aiTech.test(tech))) result.push("ai");
  if (work.tech.some((tech) => xrTech.test(tech) || interactiveTech.test(tech)) || /XR/i.test(work.role ?? "")) {
    result.push("xr");
  }
  if (/Director/i.test(work.role ?? "")) result.push("direction");
  return result;
}

export const techGroups = [
  { id: "unity", label: "Unity", match: /^Unity$/i },
  { id: "touchdesigner", label: "Touchdesigner", match: /Touchdesigner/i },
  { id: "xr-sdk", label: "Meta SDK / XR", match: xrTech },
  { id: "ai-tech", label: "AI", match: aiTech },
  { id: "web", label: "Web", match: /React|Three\.js|WebGL|HTML|JavaScript|WebSocket/i },
  { id: "physical", label: "Physical", match: /Arduino|OSC|Kinect|EEG|LiDAR/i },
] as const;

export function getConnectedWorks(work: Work) {
  const inputs = new Set(work.tech.map(techKey));
  return publicWorks
    .filter((other) => other.slug !== work.slug)
    .map((other) => ({
      work: other,
      shared: [...new Set(other.tech.map(techKey))].filter((key) => inputs.has(key)).length,
    }))
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 6)
    .map(({ work }) => work);
}

export const lectures = [
  { title: "Digital Media Visual 1-2 (BFA)", org: "Korea National University of Arts", period: "2026 —" },
  { title: "Stage Design (BFA)", org: "Korea National University of Arts", period: "2025 —" },
  { title: "Performing Arts Industries & Media (MFA)", org: "Korea National University of Arts", period: "2024 —" },
  { title: "Stage Design (MFA)", org: "Korea National University of Arts", period: "2024 —" },
];

export const workshops = [
  { title: "미디어스케이핑 멘토", org: "업스케일링 성남", period: "2026.02 — 2026.05" },
  { title: "크리에이티브 코딩 멘토", org: "업스케일링 성남", period: "2025.02 — 2025.05" },
];

export const skills = [
  { category: "Unity", detail: "C# / VR, AR, MR / Shader Graph / VFX Graph" },
  { category: "Unreal", detail: "Blueprint / Niagara" },
  { category: "Touchdesigner", detail: "Python / Multimedia System / Audio Visual" },
  { category: "Blender", detail: "Geometry Node / Shader" },
  { category: "Swift", detail: "SwiftUI / VisionOS / iOS" },
  { category: "Web", detail: "Three.js / React / Next.js" },
  { category: "AI", detail: "ComfyUI / n8n" },
];

export const education = [
  { title: "Korea National University of Arts", detail: "Multimedia / 2023 —" },
  { title: "Korea National University of Arts", detail: "Korean Traditional Arts Theory / 2017 — 2022" },
];

export const tdCli = {
  label: "TD-CLI",
  description: "Touchdesigner와 Claude Code 연동 도구",
  href: "https://github.com/0dot77/td-cli",
  writeup: "/blog/ko/tdcli_1",
};

export const collection = {
  label: "collection",
  description: "Curated media-tech tools & resources",
  href: "/collection",
};

export const navigation = [
  { label: "blog", href: "/blog" },
  collection,
];

export const contacts = [
  { label: "yty0706@gmail.com", href: "mailto:yty0706@gmail.com" },
  { label: "GitHub", href: "https://github.com/0dot77", external: true },
  { label: "Instagram", href: "https://instagram.com/0dot77", external: true },
];
