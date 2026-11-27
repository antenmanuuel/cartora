import { Link, type Href } from 'expo-router';
import { BarChart3, ListPlus, Sparkles, type LucideIcon } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { useThemeColors } from '@/theme';

const ACTIONS: { href: Href; label: string; icon: LucideIcon }[] = [
  { href: '/assistant', label: 'Ask AI', icon: Sparkles },
  { href: '/lists', label: 'New list', icon: ListPlus },
  { href: '/analytics', label: 'Insights', icon: BarChart3 },
];

export function QuickActions() {
  const c = useThemeColors();
  return (
    <View className="flex-row overflow-hidden rounded-[24px] border border-border bg-card">
      {ACTIONS.map(({ href, label, icon: Icon }, index) => (
        <View key={label} className={index > 0 ? 'flex-1 border-l border-border' : 'flex-1'}>
          <Link href={href} asChild>
            <PressableScale
              accessibilityRole="link"
              accessibilityLabel={label}
              className="min-h-[78px] items-center justify-center gap-2">
              <Icon size={22} color={c.primary} strokeWidth={1.8} />
              <Text className="font-sans-semibold text-[11px] text-foreground">{label}</Text>
            </PressableScale>
          </Link>
        </View>
      ))}
    </View>
  );
}
