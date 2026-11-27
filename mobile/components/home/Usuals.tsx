import { ScrollView, Text, View } from 'react-native';

import { Section } from '@/components/ui/Section';
import { SeeAll } from '@/components/ui/SeeAll';
import type { ProductStat } from '@/lib/domain/analytics';
import { formatMoney } from '@/lib/domain/money';
import { useDataStore } from '@/lib/store/data-store';
import { useMerchantNames } from '@/lib/store/selectors';
import { useThemeShadows } from '@/theme';

export function Usuals({ stats, limit = 8 }: { stats: ProductStat[]; limit?: number }) {
  const currency = useDataStore((s) => s.profile.currency);
  const merchantNames = useMerchantNames();
  const shadows = useThemeShadows();

  return (
    <Section title="Your usuals" action={<SeeAll href="/analytics" label="Insights" />}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="-mx-5"
        contentContainerClassName="gap-3 px-5 pb-1">
        {stats.slice(0, limit).map((stat, index) => {
          const price = formatMoney(stat.lastPrice, currency);
          const merchant = merchantNames.get(stat.preferredMerchantId) ?? 'Unknown merchant';
          return (
            <View
              key={stat.product.id}
              accessible
              accessibilityLabel={`${stat.product.name}, ${price} last paid, bought ${stat.occasions} times, usually at ${merchant}`}
              className="min-h-40 w-44 rounded-[22px] border border-border bg-card p-4"
              style={{ boxShadow: shadows.card }}>
              <View className="flex-row justify-between">
                <Text className="font-sans-semibold text-[11px] uppercase tracking-[1.32px] text-muted-foreground">
                  {stat.product.category}
                </Text>
                <Text className="font-sans-semibold text-[11px] text-muted-foreground">
                  {String(index + 1).padStart(2, '0')}
                </Text>
              </View>
              <Text numberOfLines={2} className="mt-5 font-display text-lg leading-[22px] tracking-[-0.45px] text-foreground">
                {stat.product.name}
              </Text>
              <View className="mt-auto pt-5">
                <Text className="font-display text-[22px] tracking-[-0.88px] text-foreground" style={{ fontVariant: ['tabular-nums'] }}>
                  {price}
                  <Text className="font-sans text-xs text-muted-foreground"> last paid</Text>
                </Text>
                <Text numberOfLines={1} className="mt-1 font-sans text-[11px] text-muted-foreground">
                  {stat.occasions}× bought · {merchant}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </Section>
  );
}
