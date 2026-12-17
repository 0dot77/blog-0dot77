// Public works follow the 2026-11-27 CV in order: 25 projects, then 11 earlier shows.
// Values the CV marks as needing confirmation are omitted from display fields and described in todo.
// Context lines come from the February 2026 about page (49c7d4d). The site never renders needsConfirm or todo.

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
  year: number | null;   // null = the CV does not confirm the year
  period?: string;       // exact dates, only where the CV gives them
  form?: string;
  venue?: string;
  role: string | null;   // null = the CV does not confirm the credit
  collaborators?: string;
  scale?: string;
  tech: string[];
  note?: string;
  context?: string;
  needsConfirm?: boolean;
  description?: string;
  links?: { label: string; href: string }[];
  verified: boolean;
  todo?: string;
  featured?: boolean;
  en?: Partial<Record<"form" | "venue" | "role" | "collaborators" | "scale" | "context" | "description" | "note", string>> & { links?: string[] };
  enTodo?: string;
}

export const works: Work[] = [
  // 주요 프로젝트 · 작품 (CV order, 25)
  { slug: "doldoldol", year: 2026, period: "2026. 10. 23. - 2026. 10. 25.", title: "돌돌돌", form: "XR 단체 퍼포먼스",
    venue: "2026 성남 테크아트 페스티벌, 성남 탄천 다목적광장 (주최 성남시 · 주관 성남문화재단)",
    role: null, scale: "Meta Quest 3 회차당 14대(예비 포함 28대) · 회차당 관객 14명", tech: [], verified: true, featured: true,
    needsConfirm: true, todo: "역할 'XR 개발·기술 운영' — 크레딧 표기 확인 필요",
    en: { form: "XR group performance", venue: "2026 Seongnam TechArt Festival, Seongnam Tancheon multipurpose plaza (hosted by Seongnam City · organized by Seongnam Cultural Foundation)", scale: "14 Meta Quest 3 headsets per session (28 including spares) · 14 audience members per session" } },
  { slug: "heg", year: 2026, period: "2026. 10. 23. - 2026. 10. 25.", title: "H.E.G (Happy Eco Garden)", form: "디지털 가든 〈공생 정원〉 인터랙티브 미디어월",
    venue: "2026 성남 테크아트 페스티벌 디지털 가든 〈공생 정원〉 커먼존 B, 성남 탄천 (주최·주관 성남시 · 성남문화재단)",
    role: "공동작가 (유태양 · 박지현 · 김인영)", collaborators: "YEPS (유태양 · 박지현 · 김인영)", tech: [], verified: true, featured: true,
    en: { form: "Digital garden 〈공생 정원〉 interactive media wall", venue: "2026 Seongnam TechArt Festival digital garden 〈공생 정원〉 Common Zone B, Seongnam Tancheon (hosted and organized by Seongnam City · Seongnam Cultural Foundation)", role: "Co-author (Taeyang Yoo · 박지현 · 김인영)", collaborators: "YEPS (Taeyang Yoo · 박지현 · 김인영)" } },
  { slug: "tapssaki", year: 2026, period: "2026. 11. 06. - 2026. 11. 13.", title: "탑쌓기", form: "패치웍스 PATCHWORKS · 참여형 사운드 설치",
    venue: "〈모든예술31 성남〉 패치웍스 프로젝트, 성남아트센터 큐브미술관 1층 반달갤러리",
    role: "공동작가 (김영일 · 유태양 · 한광우)", collaborators: "김영일 · 한광우", scale: "블록 50개", tech: [], verified: true,
    en: { form: "PATCHWORKS · participatory sound installation", venue: "〈모든예술31 성남〉 PATCHWORKS project, Bandal Gallery, 1st floor, Cube Art Museum, Seongnam Arts Center", role: "Co-author (김영일 · Taeyang Yoo · 한광우)", collaborators: "김영일 · 한광우", scale: "50 blocks" } },
  { slug: "decisionscape", year: 2026, title: "디시전스케이프", form: "인터랙티브 도시 시뮬레이션",
    role: "Unity Developer", tech: [], verified: true,
    needsConfirm: true, todo: "장소 '크리에이티브 성수' 확인 필요",
    en: { form: "Interactive urban simulation" } },
  { slug: "nct-neo-dimension", year: 2026, period: "2026. 09. 18. - 2026. 10. 18.", title: "NCT 10TH ANNIVERSARY EXHIBITION : NEO DIMENSION", form: "전시 인터랙티브",
    venue: "IMMERSIVE DEEP (잠실)",
    role: "Preshow, Neosk 개발 (파프리 스튜디오)", collaborators: "파프리 스튜디오", tech: [], verified: true,
    en: { form: "Exhibition interactive", venue: "IMMERSIVE DEEP (Jamsil)", role: "Preshow, Neosk development (파프리 스튜디오)", collaborators: "파프리 스튜디오" } },
  { slug: "reunion-in-memory", year: 2026, period: "2026. 08. 07. - 2026. 08. 08.", title: "Reunion in Memory (이우경)", form: "MR 퍼포먼스",
    venue: "VM XR Residency 오픈 스튜디오, Very Theatre Studio (狠劇場), 타이베이",
    role: "Technical Director", collaborators: "Artist 이우경", tech: [], verified: true,
    en: { form: "MR performance", venue: "VM XR Residency open studio, Very Theatre Studio (狠劇場), Taipei", collaborators: "Artist 이우경" } },
  { slug: "after-the-artist", year: 2026, period: "2026. 11. 16. - 2026. 11. 30.", title: "A.T.A (After The Artist)", form: "인터랙티브 오브제 설치",
    venue: "성남아트센터 큐브미술관 1층 반달갤러리",
    role: null, tech: [], verified: true,
    needsConfirm: true, todo: "역할 '작가·개발' — 크레딧 표기 확인 필요",
    en: { form: "Interactive object installation", venue: "Bandal Gallery, 1st floor, Cube Art Museum, Seongnam Arts Center" } },
  { slug: "bankhouse", year: 2026, title: "은행집 BankHouse", form: "인터랙티브 게임 (바닥 인터랙션 설치)",
    venue: "술술센터 지하 1층 술술갤러리 / 영등포문화재단",
    role: "공동작가 (유태양 · 박지현 · 김인영)", collaborators: "YEPS (유태양 · 박지현 · 김인영)", tech: [], verified: true,
    en: { form: "Interactive game (floor interaction installation)", role: "Co-author (Taeyang Yoo · 박지현 · 김인영)", collaborators: "YEPS (Taeyang Yoo · 박지현 · 김인영)" }, enTodo: "venue: Unresolved names 술술센터, 술술갤러리 and 영등포문화재단." },
  { slug: "ttaks", year: 2026, title: "딱스 TTAKS", form: "네트워크 오브제",
    venue: "성북문화재단",
    role: null, tech: [], verified: true,
    needsConfirm: true, todo: "역할 '시스템·펌웨어·서버 개발' — 크레딧 확인 필요",
    en: { form: "Networked object", venue: "Seongbuk Cultural Foundation" } },
  { slug: "moonnoowmoon", year: null, title: "문문문: MOONNOOWMOON", form: "XR 관객 참여형 퍼포먼스",
    venue: "국립극단 소극장 (청파동), 국립현대무용단",
    role: "Technical Director", scale: "12명 동시 체험 네트워크 시스템", tech: ["Unity", "Multiplay", "MetaSDK"], verified: true,
    description: "HMD 12대를 연결한 장소 기반 멀티플레이, 관객 참여형 무용 퍼포먼스.",
    links: [{ label: "작업 노트 — 암묵지에 대한 생각", href: "/blog/ko/tacit_knowledge" }], featured: true,
    context: "국립현대무용단 공연, 인터랙티브 무대 기술 및 시스템 구축", needsConfirm: true,
    todo: "연도 2025 확인 필요 (2026 후속 공연 가능성)",
    en: { form: "XR audience-participation performance", scale: "Networked system for 12 people to experience it simultaneously", context: "Korea National Contemporary Dance Company (KNCDC) performance, building interactive stage technology and systems", description: "Location-based multiplayer connecting 12 HMDs, an audience-participation dance performance.", links: ["Work note — 암묵지에 대한 생각"] }, enTodo: "venue: Unresolved venue 국립극단 소극장." },
  { slug: "xr-musical-muneul-neomeo", year: 2025, title: "XR 뮤지컬, 문을 넘어",
    role: "XR Developer", tech: ["Unity", "Meta SDK", "Spatial Anchor"], verified: true,
    context: "한국예술종합학교 XR 뮤지컬, 20대의 HMD로 동시 관람하는 뮤지컬 제작", needsConfirm: true,
    todo: "공연장 확인 필요 (CV 장소 칸: 한국예술종합학교)",
    en: { context: "Korea National University of Arts XR musical, production of a musical viewed simultaneously with 20 HMDs" } },
  { slug: "trpg-2025", year: 2025, title: "TRPG:TRPG 2025", form: "인터랙티브 공연",
    venue: "크리에이티브 성수 (한국예술종합학교 아트콜라이더랩 연계)",
    role: "Technical Director", scale: "3면 프로젝션", tech: ["Unity", "Touchdesigner", "Stream Diffusion AI"], verified: true, featured: true,
    context: "크리에이티브 성수 & 한예종 아트콜라이더랩 협력 프로젝트 기술 감독", needsConfirm: true,
    en: { form: "Interactive performance", venue: "Creative X Seongsu (in association with Korea National University of Arts Art Collider Lab)", scale: "3-sided projection", context: "Technical direction for a collaborative project between Creative X Seongsu & Korea National University of Arts Art Collider Lab" } },
  { slug: "pwp-2025", year: 2025, title: "P.W.P 2025", form: "인터랙티브 게임 설치",
    venue: "크리에이티브 성수 (한국예술종합학교 아트콜라이더랩 연계)",
    role: "공동작가 (유태양 · 박지현 · 김인영)", collaborators: "YEPS (유태양 · 박지현 · 김인영)", tech: ["Unity", "C#", "OSC", "Arduino"], verified: true, featured: true,
    context: "크리에이티브 성수 전시, 인터랙티브 게임 고도화 작업 진행", needsConfirm: true,
    todo: "전시 기간 확인 필요",
    en: { form: "Interactive game installation", venue: "Creative X Seongsu (in association with Korea National University of Arts Art Collider Lab)", role: "Co-author (Taeyang Yoo · 박지현 · 김인영)", collaborators: "YEPS (Taeyang Yoo · 박지현 · 김인영)", context: "Creative X Seongsu exhibition, work on enhancing the interactive game" } },
  { slug: "kitty-phone", year: 2025, title: "The Secret Messages From Kitty Phone", form: "VRChat 월드",
    venue: "VRChat 산리오 버추얼 페스티벌",
    role: "Technical Director", tech: ["Unity", "VRChat", "VRC SDK"], verified: true,
    context: "VRChat 산리오(Sanrio) 인터랙티브 월드 제작", needsConfirm: true,
    en: { form: "VRChat world", venue: "VRChat Sanrio Virtual Festival", context: "Production of a Sanrio interactive world in VRChat" } },
  { slug: "harmonic-nostalgia", year: null, title: "Harmonic Nostalgia (박단비)", form: "XR",
    venue: "아트코리아랩 〈수퍼 테스트베드 Super Testbed〉",
    role: "Technical Director · 오디오 비주얼 VR 작품 전체 개발", collaborators: "박단비 (작가)", tech: ["Unity", "MetaSDK", "VFXGraph"], verified: true, featured: true,
    context: "박단비 작가 협업 미디어 아트 프로젝트, 기술 및 시스템 총괄", needsConfirm: true,
    todo: "연도 2025 확인 필요",
    en: { venue: "Arts Korea Lab 〈수퍼 테스트베드 Super Testbed〉", role: "Technical Director · full development of an audiovisual VR work", collaborators: "박단비 (artist)", context: "Media art project in collaboration with artist 박단비, overseeing technology and systems" } },
  { slug: "the-cafe", year: null, title: "The Cafe (이도현)", form: "XR",
    role: "Technical Director (파프리 스튜디오)", collaborators: "이도현 (작가) · 파프리 스튜디오", tech: ["Unity", "LiDAR Scanning", "MetaSDK"], verified: true, featured: true,
    context: "이도현 작가 협업, VR 인터랙션 개발, LiDAR Scanning", needsConfirm: true,
    todo: "연도 확인 필요 (연구실적 2024 / 이력서 2026-04·옛 about 2025), 장소 '상업화랑 전시' 확인 필요",
    en: { role: "Technical Director (파프리 스튜디오)", collaborators: "이도현 (artist) · 파프리 스튜디오", context: "Collaboration with artist 이도현, VR interaction development, LiDAR Scanning" } },
  { slug: "a-person-inside-the-box", year: 2024, title: "A Person Inside The Box", form: "XR",
    venue: "아트코리아랩 〈수퍼 테스트베드 Super Testbed〉 (XR 메타버스 LAB)",
    role: "XR Developer", tech: ["Unity", "Meta SDK"], verified: true,
    context: "아트코리아랩 프로젝트, VR/MR 환경의 몰입형 경험 구현", needsConfirm: true,
    en: { venue: "Arts Korea Lab 〈수퍼 테스트베드 Super Testbed〉 (XR Metaverse LAB)", context: "Arts Korea Lab project, implementation of an immersive experience in a VR/MR environment" } },
  { slug: "trpg-2024", year: 2024, title: "TRPG:TRPG 2024", form: "인터랙티브 미디어월",
    venue: "한국예술종합학교 아트콜라이더랩 (AC Media Wall)",
    role: "Interactive Developer", tech: ["Unity", "Touchdesigner", "StreamDiffusion AI"], verified: true,
    context: "한국예술종합학교 아트콜라이더랩, 관객 참여형 로직 및 비주얼 개발", needsConfirm: true,
    todo: "월(2024. 11.) 확인 필요",
    en: { form: "Interactive media wall", venue: "Korea National University of Arts Art Collider Lab (AC Media Wall)", context: "Korea National University of Arts Art Collider Lab, development of audience-participation logic and visuals" } },
  { slug: "kncdc-dance-tech-lab", year: 2024, title: "2024 무용X기술 창작랩", form: "무용·기술 창작 리서치",
    venue: "국립현대무용단 · 댄스 하우스",
    role: null, collaborators: "D.O.F (이우경 · 이광현 · 유태양) · 정다슬(무용)", tech: ["Unity", "Meta SDK", "Azure Kinect"], verified: true,
    context: "무용과 기술을 결합한 XR 실험 프로젝트 연구 및 프로토타이핑", needsConfirm: true,
    todo: "역할 '기술전문가 (D.O.F — 이우경 · 이광현 · 유태양)' — 역할 세부 확인 필요 (이전 사이트 표기: XR Developer)",
    en: { form: "Dance and technology creative research", venue: "Korea National Contemporary Dance Company (KNCDC) · Dance House", collaborators: "D.O.F (이우경 · 이광현 · Taeyang Yoo) · 정다슬 (dance)", context: "Research and prototyping for an experimental XR project combining dance and technology" } },
  { slug: "mixmate-hati", year: 2024, title: "Mixmate: Hati", form: "XR",
    venue: "코엑스 캐릭터 라이선싱 페어",
    role: "Unity XR Developer", collaborators: "파프리 스튜디오 자체 기획 HATI IP", tech: ["Unity", "Meta SDK", "Gesture Recognition"], verified: true,
    context: "캐릭터 라이센싱 페어를 위한 MR 캐릭터 상호작용 컨텐츠 개발", needsConfirm: true,
    todo: "캐릭터 라이선싱 페어 일자 확인 필요",
    en: { venue: "COEX Character Licensing Fair", collaborators: "HATI IP planned in-house by 파프리 스튜디오", context: "Development of MR character interaction content for the Character Licensing Fair" } },
  { slug: "mixmate", year: 2024, title: "Mixmate", form: "MR 소개팅 콘텐츠",
    venue: "한국콘텐츠진흥원 뉴콘텐츠아카데미(NCA) · 홍대 상상마당",
    role: "Technical Director", tech: ["Unity", "Photon Fusion"], verified: true,
    context: "한국콘텐츠진흥원 뉴콘텐츠아카데미, 멀티 유저 네트워크 아키텍처 구축", needsConfirm: true,
    en: { form: "MR blind date content", venue: "Korea Creative Content Agency (KOCCA) New Content Academy (NCA) · KT&G SangSang Madang Hongdae", context: "Korea Creative Content Agency (KOCCA) New Content Academy (NCA), building a multi-user network architecture" } },
  { slug: "bloom-bloom-bash", year: 2024, title: "Bloom Bloom Bash!", form: "인터랙티브 미디어월",
    venue: "한국예술종합학교 아트콜라이더랩 (AC Media Wall)",
    role: "Interactive Developer", tech: ["Touchdesigner", "GLSL", "Azure Kinect"], verified: true,
    context: "실시간 관객 상호작용 디지털 미디어 콘텐츠 개발", needsConfirm: true,
    en: { form: "Interactive media wall", venue: "Korea National University of Arts Art Collider Lab (AC Media Wall)", context: "Development of real-time audience-interactive digital media content" } },
  { slug: "jaeraeak-jongmyo", year: 2023, title: "재래악 = 종묘", form: "무대 영상",
    venue: "수림문화재단 김희수아트센터",
    role: null, tech: ["Touchdesigner"], verified: true,
    context: "수림문화재단 공연, 미디어 파사드 영상 디자인 및 제작", needsConfirm: true,
    todo: "역할 'Video Designer' — 세부 범위 확인 필요, 공연 일자(2023. 07. - 2023. 11.) 확인 필요",
    en: { form: "Stage video", context: "Soorim Cultural Foundation performance, design and production of media façade video" }, enTodo: "venue: Unresolved venue 김희수아트센터." },
  { slug: "ankle", year: 2023, title: "발목", form: "연극 인터랙티브 영상",
    venue: "콘텐츠문화광장 스테이지66 (한국콘텐츠진흥원)",
    role: "Interactive Developer", collaborators: "파프리 — 이광현 · 유태양 · 임민재", tech: ["Touchdesigner", "Midi-OSC"], verified: true,
    context: "콘텐츠문화광장 스테이지66, 무대 반응형 인터랙티브 시스템 개발", needsConfirm: true,
    todo: "공연 기간·회차(2023. 07.) 확인 필요",
    en: { form: "Interactive video for a play", collaborators: "파프리 — 이광현 · Taeyang Yoo · 임민재" }, enTodo: "venue: Unresolved venue 콘텐츠문화광장. context: Unresolved venue 콘텐츠문화광장." },
  { slug: "pwp-2023", year: 2023, title: "P.W.P: Pigeon Want Peace", form: "인터랙티브 게임 설치",
    role: "공동작가 (유태양 · 박지현 · 김인영)", collaborators: "YEPS (유태양 · 박지현 · 김인영)", tech: ["Unity", "Arduino"], verified: true,
    context: "한국예술종합학교 아트콜라이더랩, 프로젝트 연출 및 메인 콘텐츠 개발", needsConfirm: true,
    todo: "전시 공간·일자 확인 필요 (CV 장소 칸: 한국예술종합학교 아트콜라이더랩 AC-Cave)",
    en: { form: "Interactive game installation", role: "Co-author (Taeyang Yoo · 박지현 · 김인영)", collaborators: "YEPS (Taeyang Yoo · 박지현 · 김인영)", context: "Korea National University of Arts Art Collider Lab, project direction and main content development" } },

  // 전시 · 공연 참여 — 이전 작업 (CV order, 11)
  { slug: "futurelab-meta", year: 2023, title: "Futurelab Meta", venue: "스마일게이트 퓨쳐랩",
    role: "Interactive Web Developer", tech: ["React", "Three.js", "WebGL", "WebSocket"], verified: true,
    context: "스마일게이트 퓨쳐랩, 웹 기반 인터랙티브 메타버스 플랫폼 개발", needsConfirm: true,
    en: { venue: "Smilegate Future Lab", context: "Smilegate Future Lab, development of a web-based interactive metaverse platform" } },
  { slug: "maeul-sowon-sindang", year: 2022, title: "마을, 소원, 신당", venue: "주오사카 한국 문화원",
    role: "Interactive Developer", tech: [], verified: true,
    en: { venue: "Korean Cultural Center Osaka" } },
  { slug: "persona-l", year: 2022, title: "Persona L", venue: "Ars Electronica",
    role: "Web Developer", tech: ["HTML/CSS", "JavaScript"], verified: true,
    context: "Ars Electronica 출품작, 웹 페이지 제작", needsConfirm: true,
    en: { context: "Work submitted to Ars Electronica, web page production" } },
  { slug: "inside-the-lumi-cube", year: 2022, title: "Inside the Lumi Cube", venue: "Ars Electronica",
    role: "Web Developer", tech: ["HTML/CSS", "JavaScript"], verified: true,
    context: "Ars Electronica 페스티벌 전시 웹 뷰어 제작", needsConfirm: true,
    en: { context: "Production of a web viewer for an exhibition at the Ars Electronica festival" } },
  { slug: "hustle", year: 2022, title: "야단법석 Hustle", venue: "Ars Electronica",
    role: "Unity & Web Developer", tech: ["Unity", "WebGL"], verified: true,
    context: "Ars Electronica 전시, Unity WebGL과 웹 기술 연동 하이브리드 콘텐츠", needsConfirm: true,
    en: { context: "Ars Electronica exhibition, hybrid content connecting Unity WebGL and web technology" } },
  { slug: "mistake", year: 2022, title: "실수 Mistake", venue: "전주세계소리문화축제",
    role: "Interactive Developer", tech: ["TouchDesigner", "Audio Reactive"], verified: true,
    context: "전주세계소리문화축제, 소리 반응형 비주얼라이제이션 구현", needsConfirm: true,
    en: { venue: "Jeonju International Sori Festival", context: "Jeonju International Sori Festival, implementation of sound-reactive visualization" } },
  { slug: "barihaengcheonga", year: 2022, title: "바리행천가", venue: "한국예술종합학교 K-Arts On-Road",
    role: "Interactive Developer", tech: [], verified: true,
    en: { venue: "Korea National University of Arts K-Arts On-Road" } },
  { slug: "oegyemuljil-gwanchalilji", year: 2022, title: "외계물질 관찰일지 프로젝트", venue: "한국문화예술위원회",
    role: "Interactive Web Developer", tech: [], verified: true,
    en: { venue: "Arts Council Korea (ARKO)" } },
  { slug: "gongmyeong-jungyong", year: 2022, title: "공명 : 중용", venue: "한국문화예술위원회",
    role: "Interactive Developer", tech: ["Touchdesigner", "Deep Learning", "EEG"], verified: true,
    context: "한국문화예술위원회, 실시간 데이터 처리 및 시각화 알고리즘 구현", needsConfirm: true,
    en: { venue: "Arts Council Korea (ARKO)", context: "Arts Council Korea (ARKO), implementation of real-time data processing and visualization algorithms" } },
  { slug: "artijecta", year: 2022, title: "Artijecta", venue: "한국문화예술위원회",
    role: "Interactive Developer", tech: [], verified: true,
    en: { venue: "Arts Council Korea (ARKO)" } },
  { slug: "ac-lab-research-program", year: 2022, title: "AC Lab Research Program", venue: "한국예술종합학교 아트콜라이더랩",
    role: "Web Artist", tech: [], verified: true,
    en: { venue: "Korea National University of Arts Art Collider Lab" } },

  // Not in the CV lists: hidden (noindex, not linked, not in the sitemap). Routes stay.
  {
    slug: "so-moon", title: "소문 (So-Moon)", year: 2026, role: null,
    tech: ["Meta Quest MR/VR", "Rail", "Walkman"],
    note: "K-Arts 졸업작품 · 심사 2026-12-21",
    verified: false, featured: true, todo: "brief 기반 — 역할·설명·크레딧 확인 필요",
    enTodo: "note: Graduation and review note, withheld under Part A.",
  },
  {
    slug: "immersive-performance", title: "이머시브 퍼포먼스", year: null, role: null, tech: [],
    verified: false, featured: true, todo: "제목·연도·역할 확인 필요 (문문문과 같은 작업인지 확인)",
  },
  { slug: "imagine-your-heart", year: 2026, title: "Imagine Your Heart", role: "Mentor, Technical Director", tech: ["Unity", "MetaSDK", "Blender", "AI"], verified: false, featured: true,
    context: "LG 융합예술영재 멘토, Unity를 활용한 인터랙티브 영화 개발", needsConfirm: true,
    todo: "CV(2026-11-27)의 주요 프로젝트·전시 목록에 없음 — 교육 경력 'LG융합예술영재 멘토'(2025)로만 기재. 작품으로 둘지 확인 필요",
    enTodo: "context: Unresolved programme LG 융합예술영재." },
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

export const teaching: { year: number; title: string; org: string; period: string; audience: string; course?: true; todo?: string; en?: Partial<Record<"title" | "org" | "period" | "audience", string>>; enTodo?: string }[] = [
  { year: 2026, title: "디지털미디어비주얼 1, 2", org: "한국예술종합학교 영상원 멀티미디어영상과 예술사", period: "2026. 1,2학기", audience: "학부(예술사)", course: true,
    en: { title: "Digital Media Visual 1, 2", org: "Korea National University of Arts School of Film, TV & Multimedia, Department of Multimedia, BFA", period: "2026, semesters 1,2", audience: "BFA students" } },
  { year: 2026, title: "이머시브 퍼포먼스 1, 2", org: "한국예술종합학교 영상원", period: "2026.", audience: "예술사, 전문사", course: true,
    en: { title: "Immersive Performance 1, 2", org: "Korea National University of Arts School of Film, TV & Multimedia", audience: "BFA, MFA" } },
  { year: 2026, title: "스테이지디자인", org: "한국예술종합학교 무용원 창작과 예술사", period: "2026. 2학기", audience: "학부(예술사)", course: true,
    en: { title: "Stage Design", org: "Korea National University of Arts School of Dance, Department of Choreography, BFA", period: "2026, semester 2", audience: "BFA students" } },
  { year: 2026, title: "뉴콘텐츠아카데미 장기과정 3기 — 터치디자이너 고급", org: "한국콘텐츠진흥원 뉴콘텐츠아카데미", period: "2026.", audience: "장기과정 3기 수강생", todo: "기간(2026. 05. - 2026. 08.) — 일부 일정 기록 불일치, 확인 필요",
    en: { title: "New Content Academy (NCA) long-term course, cohort 3 — Advanced Touchdesigner", org: "Korea Creative Content Agency (KOCCA) New Content Academy (NCA)", audience: "Students in cohort 3 of the long-term course" } },
  { year: 2026, title: "프로젝션 맵핑", org: "성남미디어센터", period: "2026. · 12주", audience: "미디어센터 수강생",
    en: { title: "Projection Mapping", org: "Seongnam Media Center", period: "2026. · 12 weeks", audience: "Media center students" } },
  { year: 2026, title: "업스케일링 성남 2기 (미디어스케이핑 멘토)", org: "성남문화재단 · 성남미디어센터", period: "2026. 04. - 2026. 06.", audience: "참여 작가",
    en: { org: "Seongnam Cultural Foundation · Seongnam Media Center", audience: "Participating artists" }, enTodo: "title: Unresolved 미디어스케이핑." },
  { year: 2026, title: "특강 〈Interface — 무대를 인터랙티브하게 만들기〉", org: "연세대학교 글로벌인재대학 문화미디어전공", period: "2026. · 1회차 특강", audience: "학부생",
    en: { title: "Special lecture 〈Interface — 무대를 인터랙티브하게 만들기〉", period: "2026. · 1 special lecture session", audience: "Undergraduate students" }, enTodo: "org: Unresolved affiliation 연세대학교 글로벌인재대학 문화미디어전공." },
  { year: 2026, title: "특강 (LiDAR·포인트 클라우드 창작)", org: "계원예술대학교", period: "2026.", audience: "융합예술학과 학부생", todo: "일자 확인 필요",
    en: { title: "Special lecture (LiDAR · point cloud creation)" }, enTodo: "org: Unresolved institution 계원예술대학교. audience: Unresolved affiliation 계원예술대학교 융합예술학과." },
  { year: 2026, title: "포항융합예술캠프", org: "포항문화재단", period: "2026. 07. · 8회차", audience: "포항 거주 작가",
    en: { org: "Pohang Cultural Foundation", period: "2026. 07. · 8 sessions", audience: "Artists living in Pohang" }, enTodo: "title: Unresolved event 포항융합예술캠프." },
  { year: 2026, title: "클로드 마스터클래스", org: "부천시민미디어센터", period: "2026. 11. - 2026. 12.", audience: "부천시민 대상",
    en: { title: "Claude Masterclass", audience: "For Bucheon residents" }, enTodo: "org: Unresolved institution 부천시민미디어센터." },
  { year: 2026, title: "특강 (AI 활용)", org: "부천시민미디어센터", period: "2026. 09. (2회)", audience: "부천시민 대상",
    en: { title: "Special lecture (using AI)", period: "2026. 09. (2 sessions)", audience: "For Bucheon residents" }, enTodo: "org: Unresolved institution 부천시민미디어센터." },
  { year: 2026, title: "현장 묻고, AI가 돕다", org: "성남미디어센터 (성남 AI 문제해결랩)", period: "2026. 09. - 2026. 11. · 9회", audience: "미디어 활동가",
    en: { period: "2026. 09. - 2026. 11. · 9 sessions", audience: "Media practitioners" }, enTodo: "title: Unresolved programme 현장 묻고, AI가 돕다. org: Unresolved programme 성남 AI 문제해결랩." },
  { year: 2026, title: "현장 묻고, AI가 돕다", org: "성남미디어센터 (성남 AI 문제해결랩)", period: "2026. 09. - 2026. 11. · 9회", audience: "예술인",
    en: { period: "2026. 09. - 2026. 11. · 9 sessions", audience: "Artists" }, enTodo: "title: Unresolved programme 현장 묻고, AI가 돕다. org: Unresolved programme 성남 AI 문제해결랩." },
  { year: 2026, title: "현장 묻고, AI가 돕다", org: "성남미디어센터 (성남 AI 문제해결랩)", period: "2026. 09. - 2026. 11. · 9회", audience: "문화예술기관 종사자",
    en: { period: "2026. 09. - 2026. 11. · 9 sessions", audience: "Cultural and arts institution workers" }, enTodo: "title: Unresolved programme 현장 묻고, AI가 돕다. org: Unresolved programme 성남 AI 문제해결랩." },
  { year: 2026, title: "뉴아트클럽 — Feed Hijacking", org: "성남아트테크창작랩 뉴아트클럽", period: "2026. · 회차당 3시간", audience: "뉴아트클럽 참여자", todo: "기간·회차 확인 필요",
    en: { title: "New Art Club — Feed Hijacking", period: "2026. · 3 hours per session", audience: "New Art Club participants" }, enTodo: "org: Unresolved programme 성남아트테크창작랩." },
  { year: 2026, title: "뉴아트클럽 — Vibe to Code", org: "성남아트테크창작랩 뉴아트클럽", period: "2026. · 회차당 3시간", audience: "뉴아트클럽 참여자", todo: "기간·회차 확인 필요",
    en: { title: "New Art Club — Vibe to Code", period: "2026. · 3 hours per session", audience: "New Art Club participants" }, enTodo: "org: Unresolved programme 성남아트테크창작랩." },
  { year: 2026, title: "기획 워크숍 — 옵시디언으로 짓는 작가의 세컨드 브레인", org: "파프리스튜디오", period: "2026. 07. - 2026. 08. · 3주", audience: "작가",
    en: { org: "파프리스튜디오", period: "2026. 07. - 2026. 08. · 3 weeks", audience: "Artists" }, enTodo: "title: Ambiguous 기획 워크숍, which can describe a workshop about planning or a planned workshop." },
  { year: 2026, title: "기획 워크숍 — AI 활용", org: "파프리스튜디오", period: "2026. · 4회 워크숍 진행", audience: "작가",
    en: { org: "파프리스튜디오", period: "2026. · 4 workshop sessions held", audience: "Artists" }, enTodo: "title: Ambiguous 기획 워크숍, which can describe a workshop about planning or a planned workshop." },
  { year: 2025, title: "LG융합예술영재 멘토", org: "LG연암문화재단 · 한국예술종합학교", period: "2025.", audience: "융합예술영재 프로그램 학생",
    enTodo: "title: Unresolved programme LG융합예술영재. org: Unresolved institution LG연암문화재단. audience: Unresolved programme 융합예술영재 프로그램." },
  { year: 2025, title: "공연예술산업매체", org: "한국예술종합학교 무용원 예술경영 전문사", period: "2025. 2학기", audience: "예술경영 전문사", course: true,
    en: { title: "Performing Arts Industries & Media", period: "2025, semester 2" }, enTodo: "org: English name of the 예술경영 programme is unresolved. audience: English name of the 예술경영 programme is unresolved." },
  { year: 2025, title: "스테이지디자인", org: "한국예술종합학교 무용원 창작과 예술사", period: "2025.", audience: "학부(예술사)", course: true, todo: "학기 확인 필요",
    en: { title: "Stage Design", org: "Korea National University of Arts School of Dance, Department of Choreography, BFA", audience: "BFA students" } },
  { year: 2025, title: "스테이지디자인", org: "한국예술종합학교 무용원 창작과 전문사", period: "2025. 1학기", audience: "대학원생(전문사)", course: true,
    en: { title: "Stage Design", org: "Korea National University of Arts School of Dance, Department of Choreography, MFA", period: "2025, semester 1", audience: "MFA students" } },
  { year: 2025, title: "업스케일링 성남 1기 (크리에이티브 코딩 멘토)", org: "성남문화재단", period: "2025. 04. - 2025. 06.", audience: "참여 작가",
    en: { title: "Upscaling Seongnam, cohort 1 (creative coding mentor)", org: "Seongnam Cultural Foundation", audience: "Participating artists" } },
  { year: 2025, title: "Poetic Forensic 워크숍", org: "상업화랑", period: "2025.", audience: "미디어 기술에 관심이 있는 작가",
    en: { title: "Poetic Forensic workshop", audience: "Artists interested in media technology" }, enTodo: "org: Unresolved venue 상업화랑." },
  { year: 2024, title: "공연예술산업매체", org: "한국예술종합학교 무용원 예술경영 전문사", period: "2024. 2학기", audience: "예술경영 전문사", course: true,
    en: { title: "Performing Arts Industries & Media", period: "2024, semester 2" }, enTodo: "org: English name of the 예술경영 programme is unresolved. audience: English name of the 예술경영 programme is unresolved." },
  { year: 2024, title: "스테이지디자인", org: "한국예술종합학교 무용원 창작과 전문사", period: "2024. 1학기", audience: "대학원생(전문사)", course: true,
    en: { title: "Stage Design", org: "Korea National University of Arts School of Dance, Department of Choreography, MFA", period: "2024, semester 1", audience: "MFA students" } },
  { year: 2023, title: "세종시 청소년 창조문화 경연대회 멘토링", org: "세종시문화재단", period: "2023. 06. - 2023. 08.", audience: "중학생반 · 고등학생반 참가 학생", todo: "교육 장소 확인 필요",
    en: { audience: "Students in the middle school group · students in the high school group" }, enTodo: "title: Unresolved event 세종시 청소년 창조문화 경연대회. org: Unresolved institution 세종시문화재단." },
  { year: 2022, title: "Travel Into Media Art (Media Art Instructor)", org: "한국예술종합학교 발전재단", period: "2022.", audience: "초, 중등생",
    en: { audience: "Elementary and middle school students" }, enTodo: "org: Unresolved foundation 한국예술종합학교 발전재단." },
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

// Kept in the repository and not rendered since 2026-12-17.
export const education = [
  { title: "한국예술종합학교 영상원 멀티미디어영상과", detail: "예술전문사 (수료) / 2023. 02. - 2026. 02." },
  { title: "한국예술종합학교 전통예술원 한국예술학과", detail: "예술사 (학사) / 2017. 03. - 2022. 08." },
  { title: "수락고등학교", detail: "졸업 / 2011. 03. - 2014. 02." },
];

export const tdCli = {
  label: "TD-CLI",
  description: "Touchdesigner와 Claude Code 연동 도구",
  en: { description: "A tool that connects Touchdesigner and Claude Code" },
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
