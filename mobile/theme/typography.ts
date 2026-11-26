/**
 * Cartora type families, matching the design reference:
 * Bricolage Grotesque for display (hero figures, titles), Instrument Sans for UI and body.
 *
 * React Native selects a custom font by its registered name, one name per weight file.
 * `fontWeight` does not reliably pick a bold file (especially on Android), so screens
 * choose a role from `fonts` below instead of setting fontWeight.
 *
 * Each weight is imported from its own subpath so unused weights and italics are not
 * bundled into the app.
 */
import { BricolageGrotesque_500Medium } from '@expo-google-fonts/bricolage-grotesque/500Medium';
import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';
import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { InstrumentSans_400Regular } from '@expo-google-fonts/instrument-sans/400Regular';
import { InstrumentSans_500Medium } from '@expo-google-fonts/instrument-sans/500Medium';
import { InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans/600SemiBold';
import { InstrumentSans_700Bold } from '@expo-google-fonts/instrument-sans/700Bold';

/** Font files to load at startup, keyed by the family name screens refer to. */
export const fontAssets = {
  BricolageGrotesque_500Medium,
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
  InstrumentSans_700Bold,
};

type FontName = keyof typeof fontAssets;

export const fonts = {
  display: {
    medium: 'BricolageGrotesque_500Medium',
    semibold: 'BricolageGrotesque_600SemiBold',
    bold: 'BricolageGrotesque_700Bold',
  },
  sans: {
    regular: 'InstrumentSans_400Regular',
    medium: 'InstrumentSans_500Medium',
    semibold: 'InstrumentSans_600SemiBold',
    bold: 'InstrumentSans_700Bold',
  },
} as const satisfies Record<string, Record<string, FontName>>;
