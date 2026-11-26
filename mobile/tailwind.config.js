/**
 * Tailwind config for NativeWind (Tailwind v3).
 *
 * Colors come from theme/colors.json (generated from the design reference). Each class
 * reads a CSS variable that the root layout sets per light/dark scheme (theme/css-vars.ts),
 * so `bg-primary` is cobalt in light mode and lifted cobalt in dark mode.
 */
const palette = require('./theme/colors.json');

const kebab = (s) => s.replace(/[A-Z0-9]/g, (ch) => `-${ch.toLowerCase()}`);
// Keep in sync with isOpaque in theme/css-vars.ts.
const isOpaque = (token) =>
  palette.light[token].length === 7 && palette.dark[token].length === 7;

const colors = Object.fromEntries(
  Object.keys(palette.light).map((token) => {
    const name = kebab(token);
    const value = isOpaque(token)
      ? `rgb(var(--color-${name}) / <alpha-value>)`
      : `var(--color-${name})`;
    return [name, value];
  }),
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors,
      // Font roles. Family names must match theme/typography.ts (each weight is its own
      // family in React Native, so weights are separate classes, not font-semibold).
      fontFamily: {
        display: ['BricolageGrotesque_600SemiBold'],
        'display-medium': ['BricolageGrotesque_500Medium'],
        'display-bold': ['BricolageGrotesque_700Bold'],
        sans: ['InstrumentSans_400Regular'],
        'sans-medium': ['InstrumentSans_500Medium'],
        'sans-semibold': ['InstrumentSans_600SemiBold'],
        'sans-bold': ['InstrumentSans_700Bold'],
      },
    },
  },
  plugins: [],
};
