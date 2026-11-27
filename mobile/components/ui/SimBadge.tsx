import { Text, View } from 'react-native';

type Props = {
  label?: string;
};

export function SimBadge({ label = 'Simulated' }: Props) {
  return (
    <View className="self-start rounded-full border border-border bg-secondary px-2.5 py-1">
      <Text className="font-sans-bold text-[10px] uppercase tracking-[1px] text-secondary-foreground">
        {label}
      </Text>
    </View>
  );
}
