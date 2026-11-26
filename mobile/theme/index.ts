import { DarkTheme, DefaultTheme, type Theme } from 'expo-router';

import { useColorScheme } from '@/components/useColorScheme';

import { colors, type ColorScheme } from './colors';
import { fonts } from './typography';

export { colors, type ColorScheme, type ColorToken } from './colors';
export { cssVars } from './css-vars';
export { fontAssets, fonts } from './typography';

/** The active color palette for the current light/dark setting. */
export function useThemeColors() {
  return colors[useColorScheme()];
}

/**
 * Maps Cartora tokens onto React Navigation's theme, so headers, tab bars, and screen
 * backgrounds that the navigator draws itself also use our palette and typefaces.
 */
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
