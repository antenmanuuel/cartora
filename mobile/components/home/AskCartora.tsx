import { Link } from 'expo-router';
import { ChevronRight, Sparkles } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { useThemeColors, withAlpha } from '@/theme';

const PROMPTS = [
  'Create my usual shopping list',
  'How much did I spend this month?',
  'What should I consider restocking?',
];

export function AskCartora() {
  const c = useThemeColors();
  return (
    <View className="rounded-[26px] bg-foreground p-5">
      <View className="flex-row items-center gap-2">
        <Sparkles size={16} color={c.accent} />
        <Text className="font-sans-semibold text-[11px] uppercase tracking-[1.54px] text-background/65">
          Ask Cartora
        </Text>
      </View>
      <Text className="mt-3 font-display text-[26px] leading-[30px] tracking-[-1px] text-background">
        Questions in.{'\n'}Useful answers out.
      </Text>
      <View className="mt-5 border-t border-background/20">
        {PROMPTS.map((prompt, index) => (
          <Link key={prompt} href="/assistant" asChild>
            <PressableScale
              accessibilityRole="link"
              accessibilityLabel={prompt}
              className={`min-h-11 flex-row items-center justify-between py-3 ${index > 0 ? 'border-t border-background/15' : ''}`}>
              <Text className="font-sans-medium text-[13px] text-background">{prompt}</Text>
              <ChevronRight size={16} color={withAlpha(c.background, 0.6)} />
            </PressableScale>
          </Link>
        ))}
      </View>
    </View>
  );
}
