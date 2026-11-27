import { Link } from 'expo-router';
import { ArrowUpRight } from 'lucide-react-native';
import { useMemo } from 'react';
import { Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { PressableScale } from '@/components/ui/PressableScale';
import { Progress } from '@/components/ui/Progress';
import { budgetStatus } from '@/lib/domain/analytics';
import { formatMoney } from '@/lib/domain/money';
import { useDataStore } from '@/lib/store/data-store';
import { useThemeColors } from '@/theme';

export function BudgetCard() {
  const c = useThemeColors();
  const receipts = useDataStore((s) => s.receipts);
  const budget = useDataStore((s) => s.budgets.find((b) => b.kind === 'overall'));
  const status = useMemo(() => (budget ? budgetStatus(budget, receipts) : null), [budget, receipts]);

  if (!budget || !status) return null;

  const money = (amount: number) => formatMoney(amount, budget.currency);
  const summary =
    status.remaining >= 0 ? `${money(status.remaining)} left to spend` : `${money(-status.remaining)} over budget`;

  return (
    <Link href="/analytics" asChild>
      <PressableScale accessibilityRole="link" accessibilityLabel={`${budget.label}: ${money(status.spent)} of ${money(budget.amount)}, ${summary}`}>
        <Card>
          <View className="flex-row items-start justify-between gap-4">
            <View>
              <Text className="font-sans-semibold text-xs uppercase tracking-[1.44px] text-secondary-foreground">
                {budget.label}
              </Text>
              <Text className="mt-2 font-display text-[22px] tracking-[-0.77px] text-foreground" style={{ fontVariant: ['tabular-nums'] }}>
                {money(status.spent)}
                <Text className="font-sans text-sm text-muted-foreground"> / {money(budget.amount)}</Text>
              </Text>
            </View>
            <ArrowUpRight size={20} color={c.primary} />
          </View>
          <Progress ratio={status.ratio} className="mt-5" />
          <Text className="mt-2.5 font-sans-medium text-[13px] text-secondary-foreground">{summary}</Text>
        </Card>
      </PressableScale>
    </Link>
  );
}
