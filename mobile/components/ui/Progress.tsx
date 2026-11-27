import { View } from 'react-native';

import { cx } from '@/lib/cx';

export type ProgressTone = 'normal' | 'warning' | 'over';

export function progressTone(ratio: number): ProgressTone {
  if (ratio > 1) return 'over';
  if (ratio > 0.85) return 'warning';
  return 'normal';
}

const FILL: Record<ProgressTone, string> = {
  normal: 'bg-primary',
  warning: 'bg-warning',
  over: 'bg-destructive',
};

type Props = {
  ratio: number;
  accessibilityLabel?: string;
  className?: string;
};

export function Progress({ ratio, accessibilityLabel, className }: Props) {
  const clamped = Math.max(0, Math.min(1, ratio));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: `${Math.round(ratio * 100)}%` }}
      className={cx('h-2 overflow-hidden rounded-full bg-muted', className)}>
      <View
        className={cx('h-full rounded-full', FILL[progressTone(ratio)])}
        style={{ width: `${clamped * 100}%` }}
      />
    </View>
  );
}
