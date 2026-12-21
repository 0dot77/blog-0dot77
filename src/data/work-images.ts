// Project photos from the Google Drive portfolio folder (04 Portfolio/<year>/작품 | …/사진).
// Converted to webp (long edge 1800px, metadata stripped). The first entry is the cover.
// credit is set only where the original filename names the photographer.

export interface WorkImage {
  src: string;
  width: number;
  height: number;
  credit?: string;
}

export const workImages: Record<string, WorkImage[]> = {
  "ankle": [
    { src: "/works/ankle/01.webp", width: 1800, height: 1200 },
    { src: "/works/ankle/02.webp", width: 1800, height: 1200 },
    { src: "/works/ankle/03.webp", width: 1800, height: 1200 },
    { src: "/works/ankle/04.webp", width: 1800, height: 1200 },
    { src: "/works/ankle/05.webp", width: 1800, height: 1200 },
  ],
  "jaeraeak-jongmyo": [
    { src: "/works/jaeraeak-jongmyo/02.webp", width: 1800, height: 1200, credit: "© 윤찬형 / 수림문화재단" },
    { src: "/works/jaeraeak-jongmyo/01.webp", width: 1800, height: 1200, credit: "© 윤찬형 / 수림문화재단" },
    { src: "/works/jaeraeak-jongmyo/03.webp", width: 1800, height: 1200, credit: "© 윤찬형 / 수림문화재단" },
  ],
  "mixmate": [
    { src: "/works/mixmate/02.webp", width: 1800, height: 1042 },
    { src: "/works/mixmate/01.webp", width: 1800, height: 1202 },
    { src: "/works/mixmate/03.webp", width: 1800, height: 1202 },
    { src: "/works/mixmate/04.webp", width: 1800, height: 1202 },
    { src: "/works/mixmate/05.webp", width: 1800, height: 1202 },
  ],
  "mixmate-hati": [
    { src: "/works/mixmate-hati/03.webp", width: 1800, height: 1202 },
    { src: "/works/mixmate-hati/01.webp", width: 1800, height: 1202 },
    { src: "/works/mixmate-hati/02.webp", width: 1800, height: 1202 },
    { src: "/works/mixmate-hati/04.webp", width: 1800, height: 1154 },
    { src: "/works/mixmate-hati/05.webp", width: 1800, height: 1202 },
  ],
  "trpg-2024": [
    { src: "/works/trpg-2024/04.webp", width: 1800, height: 1202 },
    { src: "/works/trpg-2024/01.webp", width: 1800, height: 1202 },
    { src: "/works/trpg-2024/02.webp", width: 1800, height: 1202 },
    { src: "/works/trpg-2024/03.webp", width: 1800, height: 1202 },
    { src: "/works/trpg-2024/05.webp", width: 1800, height: 1202 },
  ],
  "a-person-inside-the-box": [
    { src: "/works/a-person-inside-the-box/05.webp", width: 1800, height: 1350 },
    { src: "/works/a-person-inside-the-box/01.webp", width: 1800, height: 1350 },
    { src: "/works/a-person-inside-the-box/02.webp", width: 1800, height: 1350 },
    { src: "/works/a-person-inside-the-box/03.webp", width: 1800, height: 1350 },
    { src: "/works/a-person-inside-the-box/04.webp", width: 1800, height: 1350 },
  ],
  "the-cafe": [
    { src: "/works/the-cafe/01.webp", width: 1800, height: 1200 },
    { src: "/works/the-cafe/02.webp", width: 1800, height: 1200 },
    { src: "/works/the-cafe/03.webp", width: 1800, height: 1200 },
  ],
  "xr-musical-muneul-neomeo": [
    { src: "/works/xr-musical-muneul-neomeo/04.webp", width: 1800, height: 1200 },
    { src: "/works/xr-musical-muneul-neomeo/01.webp", width: 1800, height: 1200 },
    { src: "/works/xr-musical-muneul-neomeo/02.webp", width: 1800, height: 1200 },
    { src: "/works/xr-musical-muneul-neomeo/03.webp", width: 1800, height: 1200 },
    { src: "/works/xr-musical-muneul-neomeo/05.webp", width: 1800, height: 1200 },
    { src: "/works/xr-musical-muneul-neomeo/06.webp", width: 1800, height: 1029 },
  ],
  "after-the-artist": [
    { src: "/works/after-the-artist/01.webp", width: 1350, height: 1800 },
    { src: "/works/after-the-artist/02.webp", width: 1237, height: 1800 },
    { src: "/works/after-the-artist/03.webp", width: 1350, height: 1800 },
    { src: "/works/after-the-artist/04.webp", width: 1350, height: 1800 },
    { src: "/works/after-the-artist/05.webp", width: 1350, height: 1800 },
  ],
  "doldoldol": [
    { src: "/works/doldoldol/04.webp", width: 1800, height: 1200, credit: "© 전소영" },
    { src: "/works/doldoldol/01.webp", width: 1200, height: 1800, credit: "© 전소영" },
    { src: "/works/doldoldol/02.webp", width: 1200, height: 1800, credit: "© 전소영" },
    { src: "/works/doldoldol/03.webp", width: 1200, height: 1800, credit: "© 전소영" },
    { src: "/works/doldoldol/05.webp", width: 1200, height: 1800, credit: "© 전소영" },
    { src: "/works/doldoldol/06.webp", width: 1350, height: 1800 },
    { src: "/works/doldoldol/07.webp", width: 1350, height: 1800 },
    { src: "/works/doldoldol/08.webp", width: 1800, height: 1350 },
    { src: "/works/doldoldol/09.webp", width: 1800, height: 1350 },
    { src: "/works/doldoldol/10.webp", width: 1800, height: 1350 },
    { src: "/works/doldoldol/11.webp", width: 1800, height: 1350 },
    { src: "/works/doldoldol/12.webp", width: 1800, height: 1350 },
  ],
  "decisionscape": [
    { src: "/works/decisionscape/01.webp", width: 1800, height: 1350 },
    { src: "/works/decisionscape/02.webp", width: 1350, height: 1800 },
    { src: "/works/decisionscape/03.webp", width: 1800, height: 1350 },
    { src: "/works/decisionscape/04.webp", width: 1350, height: 1800 },
    { src: "/works/decisionscape/05.webp", width: 1800, height: 1350 },
    { src: "/works/decisionscape/06.webp", width: 1800, height: 1350 },
  ],
  "ttaks": [
    { src: "/works/ttaks/05.webp", width: 1800, height: 1350 },
    { src: "/works/ttaks/01.webp", width: 1350, height: 1800 },
    { src: "/works/ttaks/02.webp", width: 1350, height: 1800 },
    { src: "/works/ttaks/03.webp", width: 1350, height: 1800 },
    { src: "/works/ttaks/04.webp", width: 1350, height: 1800 },
  ],
  "bankhouse": [
    { src: "/works/bankhouse/07.webp", width: 1800, height: 1200 },
    { src: "/works/bankhouse/01.webp", width: 1350, height: 1800 },
    { src: "/works/bankhouse/02.webp", width: 1350, height: 1800 },
    { src: "/works/bankhouse/03.webp", width: 1350, height: 1800 },
    { src: "/works/bankhouse/04.webp", width: 1350, height: 1800 },
    { src: "/works/bankhouse/05.webp", width: 1800, height: 1350 },
    { src: "/works/bankhouse/06.webp", width: 1200, height: 1800 },
    { src: "/works/bankhouse/08.webp", width: 1800, height: 1200 },
    { src: "/works/bankhouse/09.webp", width: 1200, height: 1800 },
    { src: "/works/bankhouse/10.webp", width: 1800, height: 1200 },
    { src: "/works/bankhouse/11.webp", width: 1800, height: 1200 },
    { src: "/works/bankhouse/12.webp", width: 1800, height: 1200 },
    { src: "/works/bankhouse/13.webp", width: 1800, height: 1200 },
  ],
  "tapssaki": [
    { src: "/works/tapssaki/01.webp", width: 1350, height: 1800 },
    { src: "/works/tapssaki/02.webp", width: 1350, height: 1800 },
    { src: "/works/tapssaki/03.webp", width: 1012, height: 1800 },
    { src: "/works/tapssaki/04.webp", width: 1350, height: 1800 },
    { src: "/works/tapssaki/05.webp", width: 1350, height: 1800 },
    { src: "/works/tapssaki/06.webp", width: 1350, height: 1800 },
  ],
};
