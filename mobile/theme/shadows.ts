import { withAlpha } from './color-utils';
import { colors, type ColorScheme } from './colors';

// Mirrors --shadow-card in the design reference.
export const shadows: Record<ColorScheme, { card: string }> = {
  light: {
    card: `0 1px 2px ${withAlpha(colors.light.foreground, 0.05)}, 0 4px 16px -8px ${withAlpha(colors.light.primary, 0.12)}`,
  },
  dark: {
    card: `0 1px 2px ${withAlpha('#000000', 0.4)}, 0 4px 16px -8px ${withAlpha('#000000', 0.5)}`,
  },
};
