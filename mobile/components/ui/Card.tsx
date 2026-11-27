import { View, type ViewProps } from 'react-native';

import { cx } from '@/lib/cx';
import { useThemeShadows } from '@/theme';

export function Card({ className, style, ...props }: ViewProps) {
  const shadows = useThemeShadows();
  return (
    <View
      className={cx('rounded-[26px] border border-border bg-card p-5', className)}
      style={[{ boxShadow: shadows.card }, style]}
      {...props}
    />
  );
}
