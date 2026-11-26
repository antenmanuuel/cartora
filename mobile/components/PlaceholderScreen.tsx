import { Text, View } from 'react-native';

type Props = {
  title: string;
  description: string;
};

/** Temporary screen body used until each tab is ported from the design reference. */
export function PlaceholderScreen({ title, description }: Props) {
  return (
    <View className="flex-1 items-center justify-center gap-2 bg-background p-6">
      <Text accessibilityRole="header" className="font-display text-[22px] text-foreground">
        {title}
      </Text>
      <Text className="text-center font-sans text-[15px] text-muted-foreground">
        {description}
      </Text>
      <View className="mt-2 rounded-full bg-primary/10 px-3 py-1">
        <Text className="font-sans-semibold text-xs text-primary">Not built yet</Text>
      </View>
    </View>
  );
}
