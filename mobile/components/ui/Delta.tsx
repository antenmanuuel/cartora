import { Text } from 'react-native';

import { cx } from '@/lib/cx';

export function formatChange(change: number | null): string {
  if (change === null) return 'No prior data';
  const arrow = change >= 0 ? '↑' : '↓';
  return `${arrow} ${Math.abs(Math.round(change * 100))}% vs previous`;
}

type Props = {
  change: number | null;
  // For spending, going down is good.
  higherIsBetter?: boolean;
  onPrimary?: boolean;
};

export function Delta({ change, higherIsBetter = false, onPrimary = false }: Props) {
  const good = change !== null && (higherIsBetter ? change >= 0 : change <= 0);
  return (
    <Text
      style={{ fontVariant: ['tabular-nums'] }}
      className={cx(
        'text-xs',
        change === null ? 'font-sans' : 'font-sans-semibold',
        onPrimary
          ? 'text-primary-foreground'
          : change === null
            ? 'text-muted-foreground'
            : good
              ? 'text-positive'
              : 'text-destructive',
      )}>
      {formatChange(change)}
    </Text>
  );
}
