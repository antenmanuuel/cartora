const FIRST_LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

// Takes the first letter or digit of each word, so "WALMART #1234" → "W1" and any script works.
export function initials(name: string): string {
  const letters = name
    .split(/\s+/)
    .map((word) => word.match(FIRST_LETTER_OR_DIGIT)?.[0])
    .filter((ch): ch is string => ch !== undefined)
    .slice(0, 2);
  return letters.length > 0 ? letters.join('').toLocaleUpperCase() : '?';
}
