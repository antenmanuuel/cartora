import { Text, View } from 'react-native';

import { initials } from '@/lib/format';

// Full class names so Tailwind can find them when scanning.
const FILLS = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5', 'bg-chart-6'];

export function avatarColorIndex(name: string): number {
  let sum = 0;
  for (const ch of name.trim().toLocaleLowerCase()) sum += ch.codePointAt(0) ?? 0;
  return sum % FILLS.length;
}

type Props = {
  name: string;
  size?: number;
};

export function MerchantAvatar({ name, size = 44 }: Props) {
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      className={`items-center justify-center rounded-[14px] ${FILLS[avatarColorIndex(name)]}`}
      style={{ width: size, height: size }}>
      <Text className="font-display-bold text-xs tracking-[-0.24px] text-on-fill">
        {initials(name)}
      </Text>
    </View>
  );
}
