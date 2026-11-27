import { Text } from 'react-native';

import { cx } from '@/lib/cx';

import { PressableScale } from './PressableScale';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

export function Chip({ label, selected = false, onPress }: Props) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={cx(
        'min-h-11 flex-row items-center rounded-full border px-4',
        selected ? 'border-primary bg-primary' : 'border-border bg-card',
      )}>
      <Text
        className={cx(
          'font-sans-semibold text-[13px]',
          selected ? 'text-primary-foreground' : 'text-foreground',
        )}>
        {label}
      </Text>
    </PressableScale>
  );
}
