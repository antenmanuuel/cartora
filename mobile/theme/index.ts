import { DarkTheme, DefaultTheme, type Theme } from 'expo-router';

import { useColorScheme } from '@/components/useColorScheme';

import { colors, type ColorScheme } from './colors';
import { shadows } from './shadows';
import { fonts } from './typography';

export { withAlpha } from './color-utils';
export { colors, type ColorScheme, type ColorToken } from './colors';
export { cssVars } from './css-vars';
export { shadows } from './shadows';
export { fontAssets, fonts } from './typography';

export function useThemeColors() {
  return colors[useColorScheme()];
}

export function useThemeShadows() {
  return shadows[useColorScheme()];
}

export function navigationTheme(scheme: ColorScheme): Theme {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const c = colors[scheme];
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: c.primary,
      background: c.background,
      card: c.card,
      text: c.foreground,
      border: c.border,
      notification: c.accent,
    },
    fonts: {
      regular: { fontFamily: fonts.sans.regular, fontWeight: 'normal' },
      medium: { fontFamily: fonts.sans.medium, fontWeight: 'normal' },
      bold: { fontFamily: fonts.sans.semibold, fontWeight: 'normal' },
      heavy: { fontFamily: fonts.sans.bold, fontWeight: 'normal' },
    },
  };
}
