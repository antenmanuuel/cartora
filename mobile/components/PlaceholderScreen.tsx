import { StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';

type Props = {
  title: string;
  description: string;
};

/** Temporary screen body used until each tab is ported from the design reference. */
export function PlaceholderScreen({ title, description }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
  },
  description: {
    fontSize: 15,
    textAlign: 'center',
    opacity: 0.7,
  },
});
