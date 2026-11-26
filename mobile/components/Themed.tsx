import {
  Text as DefaultText,
  View as DefaultView,
  type TextProps,
  type ViewProps,
} from 'react-native';

import { fonts, useThemeColors } from '@/theme';

/** Text in the theme's foreground color and Cartora's body typeface. */
export function Text({ style, ...props }: TextProps) {
  const c = useThemeColors();
  return (
    <DefaultText
      style={[{ color: c.foreground, fontFamily: fonts.sans.regular }, style]}
      {...props}
    />
  );
}

/** View filled with the theme's background color. */
export function View({ style, ...props }: ViewProps) {
  const c = useThemeColors();
  return <DefaultView style={[{ backgroundColor: c.background }, style]} {...props} />;
}
