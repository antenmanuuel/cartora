import { vars } from 'nativewind';

import { colors, type ColorScheme } from './colors';

// Opaque tokens become "R G B" channels so opacity modifiers (bg-primary/10) work.
// Keep isOpaque in sync with tailwind.config.js.
const isOpaque = (token: keyof typeof colors.light) =>
  colors.light[token].length === 7 && colors.dark[token].length === 7;

const kebab = (s: string) => s.replace(/[A-Z0-9]/g, (ch) => `-${ch.toLowerCase()}`);

function channels(hex: string) {
  const n = parseInt(hex.slice(1, 7), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

function buildVars(scheme: ColorScheme) {
  const out: Record<string, string> = {};
  for (const token of Object.keys(colors.light) as (keyof typeof colors.light)[]) {
    const value = colors[scheme][token];
    out[`--color-${kebab(token)}`] = isOpaque(token) ? channels(value) : value;
  }
  return vars(out);
}

export const cssVars = { light: buildVars('light'), dark: buildVars('dark') };
