import { hasHangul } from "@/lib/english";

export function KoreanNames({ text }: { text?: string }) {
  return text?.split(/(\p{Script=Hangul}+(?: \p{Script=Hangul}+)*)/u).map((part, index) =>
    hasHangul(part) ? <span key={index} lang="ko">{part}</span> : part,
  );
}
