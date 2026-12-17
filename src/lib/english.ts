export function hasHangul(text: string) {
  return /\p{Script=Hangul}/u.test(text);
}

export function english(original: string | null | undefined, translation?: string) {
  return translation ?? (original && !hasHangul(original) ? original : undefined);
}
