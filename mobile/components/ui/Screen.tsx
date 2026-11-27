import { Link, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useThemeColors } from '@/theme';

import { PressableScale } from './PressableScale';

type Props = {
  title: string;
  back?: boolean;
  right?: ReactNode;
  children: ReactNode;
};

export function Screen({ title, back = false, right, children }: Props) {
  const router = useRouter();
  const c = useThemeColors();

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <View className="h-12 flex-row items-center justify-between px-3">
        <View className="min-w-16 flex-row items-center">
          {back ? (
            <PressableScale
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Back"
              className="min-h-11 flex-row items-center pr-2">
              <ChevronLeft size={24} color={c.primary} />
              <Text className="font-sans-medium text-sm text-primary">Back</Text>
            </PressableScale>
          ) : (
            <Link href="/" accessibilityLabel="Cartora home" className="min-h-11 justify-center px-2">
              <Text className="font-display-bold text-lg tracking-[-0.72px] text-foreground">
                cartora<Text className="text-accent">.</Text>
              </Text>
            </Link>
          )}
        </View>
        {back ? (
          <Text numberOfLines={1} className="flex-1 px-2 text-center font-display text-base text-foreground">
            {title}
          </Text>
        ) : null}
        <View className="min-w-16 flex-row items-center justify-end gap-1">{right}</View>
      </View>
      <ScrollView contentContainerClassName="gap-8 px-5 pb-10">
        {back ? null : (
          <View className="pt-5">
            <View className="mb-2 h-1 w-7 rounded-full bg-accent" />
            <Text accessibilityRole="header" className="font-display text-title-lg text-foreground">
              {title}
            </Text>
          </View>
        )}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
