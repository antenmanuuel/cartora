/**
 * Display formatting helpers, ported from the design reference's
 * `src/lib/cartora/format.ts`. Pure functions: no React, no device APIs.
 */

const FIRST_LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

/**
 * Up to two uppercase initials for an avatar, e.g. "Trader Joe's" → "TJ".
 *
 * Fixes two bugs in the prototype's version, which took the first UTF-16 code unit of
 * each word: receipt names like "WALMART #1234" produced "W#", and characters outside
 * the Basic Multilingual Plane were split in half. This version takes the first letter
 * or digit of each word, and works for any script.
 */
export function initials(name: string): string {
  const letters = name
    .split(/\s+/)
    .map((word) => word.match(FIRST_LETTER_OR_DIGIT)?.[0])
    .filter((ch): ch is string => ch !== undefined)
    .slice(0, 2);
  return letters.length > 0 ? letters.join('').toLocaleUpperCase() : '?';
}
