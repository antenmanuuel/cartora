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
      // Letter spacing in px: React Native has no em units.
      fontSize: {
        'title-lg': ['36px', { lineHeight: '38px', letterSpacing: '-1.8px' }],
        'section-title': ['20px', { lineHeight: '24px', letterSpacing: '-0.7px' }],
      },
      // Must match theme/typography.ts.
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
