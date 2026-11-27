import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { cx } from '@/lib/cx';
import { useThemeShadows } from '@/theme';

type Props = {
  children: ReactNode;
  className?: string;
};

export function List({ children, className }: Props) {
  const shadows = useThemeShadows();
  const items = Children.toArray(children);

  return (
    <View
      className={cx('rounded-[22px] border border-border bg-card px-4', className)}
      style={{ boxShadow: shadows.card }}>
      {items.map((child, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <View
              testID="list-separator"
              className="bg-border"
              style={{ height: StyleSheet.hairlineWidth }}
            />
          )}
          {child}
        </Fragment>
      ))}
    </View>
  );
}
