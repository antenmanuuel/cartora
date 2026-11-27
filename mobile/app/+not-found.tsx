import { Link, Stack } from 'expo-router';
import { Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View className="flex-1 items-center justify-center gap-4 bg-background p-5">
        <Text className="font-display text-xl text-foreground">This screen does not exist.</Text>
        <Link href="/" className="py-4">
          <Text className="font-sans-medium text-[15px] text-primary">Go to Home</Text>
        </Link>
      </View>
    </>
  );
}
