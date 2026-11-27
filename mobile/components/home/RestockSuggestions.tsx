import { useMemo } from 'react';
import { Text } from 'react-native';

import { List } from '@/components/ui/List';
import { Row } from '@/components/ui/Row';
import { Section } from '@/components/ui/Section';
import { restockSuggestions, type ProductStat } from '@/lib/domain/analytics';

export function restockSubtitle(intervalDays: number, daysSinceLast: number): string {
  const every = intervalDays === 1 ? 'Every day' : `Every ${intervalDays} days`;
  const last = daysSinceLast === 0 ? 'today' : daysSinceLast === 1 ? 'yesterday' : `${daysSinceLast} days ago`;
  return `${every} · last bought ${last}`;
}

export function RestockSuggestions({ stats, limit = 3 }: { stats: ProductStat[]; limit?: number }) {
  const suggestions = useMemo(() => restockSuggestions(stats).slice(0, limit), [stats, limit]);
  if (suggestions.length === 0) return null;

  return (
    <Section title="Worth restocking">
      <List>
        {suggestions.map(({ stat, daysSinceLast }) => (
          <Row
            key={stat.product.id}
            title={stat.product.name}
            subtitle={restockSubtitle(stat.medianIntervalDays!, daysSinceLast)}
            strongTitle
          />
        ))}
      </List>
      <Text className="font-sans text-xs text-muted-foreground">
        Estimates from your past receipts. Cartora can’t see what’s already at home.
      </Text>
    </Section>
  );
}
