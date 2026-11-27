import { Text } from 'react-native';

import { Card } from './ui/Card';
import { Screen } from './ui/Screen';

type Props = {
  title: string;
  description: string;
};

export function PlaceholderScreen({ title, description }: Props) {
  return (
    <Screen title={title}>
      <Card className="gap-3">
        <Text className="font-sans text-[15px] text-muted-foreground">{description}</Text>
        <Text className="font-sans-semibold text-xs text-primary">Not built yet</Text>
      </Card>
    </Screen>
  );
}
