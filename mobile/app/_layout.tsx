import { useFonts } from 'expo-font';
import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { View } from 'react-native';
import 'react-native-reanimated';

import { useColorScheme } from '@/components/useColorScheme';
import { cssVars, fontAssets, navigationTheme } from '@/theme';

import '../global.css';

export {
  // Catch any errors thrown in the navigation tree and show Expo Router's error screen.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Deep links into a stack screen still get the tabs underneath, so "back" works.
  anchor: '(tabs)',
};

// Keep the native splash screen up until fonts are ready, so the first frame
// renders in Cartora's typefaces instead of flashing the system font.
void SplashScreen.preventAutoHideAsync();

/**
 * Root layout: wraps every screen in the app.
 * A Stack sits at the root so detail screens (receipt, merchant, settings, ...) can be
 * pushed on top of the whole tab bar later. The tab bar itself is one screen of this
 * stack: the `(tabs)` route group.
 */
export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    if (fontError) {
      // Fonts ship inside the app bundle, so this is unexpected. Continue with system
      // fonts rather than leaving the user stuck on the splash screen.
      console.warn('Failed to load fonts; falling back to system fonts.', fontError);
    }
    if (ready) void SplashScreen.hideAsync();
  }, [ready, fontError]);

  if (!ready) return null;

  return (
    // cssVars sets the color variables behind NativeWind classes for the active scheme.
    <View style={cssVars[colorScheme]} className="flex-1">
      <ThemeProvider value={navigationTheme(colorScheme)}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
      </ThemeProvider>
    </View>
  );
}
