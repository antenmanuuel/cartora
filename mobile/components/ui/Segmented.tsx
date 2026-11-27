import { Text, View } from 'react-native';

import { cx } from '@/lib/cx';

import { PressableScale } from './PressableScale';

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  onPrimary?: boolean;
};

export function Segmented<T extends string>({ value, options, onChange, onPrimary = false }: Props<T>) {
  return (
    <View
      accessibilityRole="tablist"
      className={cx(
        'flex-row rounded-full border p-1',
        onPrimary ? 'border-primary-foreground/15 bg-primary-foreground/10' : 'border-border bg-muted',
      )}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <View key={option.value} className="flex-1">
            <PressableScale
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => onChange(option.value)}
              className={cx(
                'min-h-10 items-center justify-center rounded-full px-3',
                selected && (onPrimary ? 'bg-primary-foreground' : 'bg-card'),
              )}>
              <Text
                className={cx(
                  'font-sans-semibold text-xs',
                  selected
                    ? onPrimary
                      ? 'text-primary'
                      : 'text-foreground'
                    : onPrimary
                      ? 'text-primary-foreground/70'
                      : 'text-muted-foreground',
                )}>
                {option.label}
              </Text>
            </PressableScale>
          </View>
        );
      })}
    </View>
  );
}
