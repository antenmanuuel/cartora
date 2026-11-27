import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

type Props = {
  title: string;
  action?: ReactNode;
  children: ReactNode;
};

export function Section({ title, action, children }: Props) {
  return (
    <View className="gap-3">
      <View className="min-h-8 flex-row items-center justify-between gap-3">
        <Text accessibilityRole="header" className="font-display text-section-title text-foreground">
          {title}
        </Text>
        {action}
      </View>
      {children}
    </View>
  );
}
