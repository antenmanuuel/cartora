import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';

import { Delta } from '@/components/ui/Delta';
import { Segmented } from '@/components/ui/Segmented';
import { periodChange, periodRange, receiptsIn, sumSpend } from '@/lib/domain/analytics';
import { formatMoney } from '@/lib/domain/money';
import { useDataStore } from '@/lib/store/data-store';

type Period = 'week' | 'month';

const PERIODS = [
  { value: 'week' as const, label: 'Week' },
  { value: 'month' as const, label: 'Month' },
];

export function SpendingSummary() {
  const receipts = useDataStore((s) => s.receipts);
  const currency = useDataStore((s) => s.profile.currency);
  const [period, setPeriod] = useState<Period>('month');

  const summary = useMemo(() => {
    const { current, previous } = periodRange(period);
    const q = { currency, range: current };
    const inPeriod = receiptsIn(receipts, q);
    const spent = sumSpend(receipts, q);
    return {
      spent,
      change: periodChange(spent, sumSpend(receipts, { currency, range: previous })),
      receiptCount: inPeriod.length,
      merchantCount: new Set(inPeriod.map((r) => r.merchantId)).size,
    };
  }, [receipts, currency, period]);

  return (
    <View className="rounded-[30px] bg-primary px-5 pb-4 pt-5" accessibilityLabel="Spending summary">
      <View className="flex-row items-center justify-between gap-3">
        <Text className="font-sans-semibold text-xs uppercase tracking-[1.44px] text-primary-foreground/75">
          {period === 'week' ? 'This week' : 'This month'}
        </Text>
        <View className="w-[146px]">
          <Segmented value={period} options={PERIODS} onChange={setPeriod} onPrimary />
        </View>
      </View>
      <Text
        accessibilityLabel={`Spent ${formatMoney(summary.spent, currency)}`}
        className="mt-7 font-display text-[46px] leading-[48px] tracking-[-2.5px] text-primary-foreground"
        style={{ fontVariant: ['tabular-nums'] }}>
        {formatMoney(summary.spent, currency)}
      </Text>
      <View className="mt-3 self-start rounded-full bg-primary-foreground/10 px-2.5 py-1">
        <Delta change={summary.change} onPrimary />
      </View>
      <View className="mt-5 flex-row border-t border-primary-foreground/20 pt-4">
        <Count value={summary.receiptCount} label="receipts" />
        <View className="w-px bg-primary-foreground/20" />
        <Count value={summary.merchantCount} label="merchants" className="pl-5" />
      </View>
    </View>
  );
}

function Count({ value, label, className }: { value: number; label: string; className?: string }) {
  return (
    <View className={`flex-1 flex-row items-baseline gap-1.5 ${className ?? ''}`}>
      <Text className="font-display text-lg text-primary-foreground" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      <Text className="font-sans text-[13px] text-primary-foreground/70">{label}</Text>
    </View>
  );
}
