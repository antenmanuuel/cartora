import { Link, type Href } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { cx } from '@/lib/cx';
import { useThemeColors, withAlpha } from '@/theme';

import { PressableScale } from './PressableScale';

type Props = {
  title: string;
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  strongTitle?: boolean;
  href?: Href;
  onPress?: () => void;
  accessibilityLabel?: string;
};

const ROW = 'min-h-11 w-full flex-row items-center gap-3 py-4';

export function Row({
  title,
  subtitle,
  left,
  right,
  strongTitle,
  href,
  onPress,
  accessibilityLabel,
}: Props) {
  const c = useThemeColors();
  const interactive = href !== undefined || onPress !== undefined;
  const label = accessibilityLabel ?? [title, subtitle].filter(Boolean).join(', ');

  const content = (
    <>
      {left}
      <View className="min-w-0 flex-1">
        <Text
          numberOfLines={1}
          className={cx(
            'text-[15px] text-foreground',
            strongTitle ? 'font-sans-semibold' : 'font-sans-medium',
          )}>
          {title}
        </Text>
        {subtitle ? (
          <Text numberOfLines={1} className="mt-0.5 font-sans text-xs text-muted-foreground">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ? <View className="items-end">{right}</View> : null}
      {interactive ? (
        <ChevronRight size={16} color={withAlpha(c.mutedForeground, 0.6)} />
      ) : null}
    </>
  );

  if (href !== undefined) {
    return (
      <Link href={href} asChild>
        <PressableScale className={ROW} accessibilityRole="link" accessibilityLabel={label}>
          {content}
        </PressableScale>
      </Link>
    );
  }
  if (onPress) {
    return (
      <PressableScale
        className={ROW}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}>
        {content}
      </PressableScale>
    );
  }
  return <View className={ROW}>{content}</View>;
}
