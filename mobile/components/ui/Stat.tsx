import { Text, View } from 'react-native';

type Props = {
  label: string;
  value: string;
  sub?: string;
};

export function Stat({ label, value, sub }: Props) {
  return (
    <View className="min-h-[104px] rounded-[20px] border border-border bg-card p-4">
      <Text className="font-sans-semibold text-[11px] uppercase tracking-[0.88px] text-muted-foreground">
        {label}
      </Text>
      <Text
        className="mt-2 font-display text-[22px] tracking-[-0.88px] text-foreground"
        style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      {sub ? <Text className="mt-1 font-sans text-[11px] text-muted-foreground">{sub}</Text> : null}
    </View>
  );
}
