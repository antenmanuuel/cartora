import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import 'react-native-reanimated';

import { useColorScheme } from '@/components/useColorScheme';

export {
  // Catch any errors thrown in the navigation tree and show Expo Router's error screen.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Deep links into a stack screen still get the tabs underneath, so "back" works.
  anchor: '(tabs)',
};

/**
 * Root layout: wraps every screen in the app.
 * A Stack sits at the root so detail screens (receipt, merchant, settings, ...) can be
 * pushed on top of the whole tab bar later. The tab bar itself is one screen of this
 * stack: the `(tabs)` route group.
 */
export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}
