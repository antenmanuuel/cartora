import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AskCartora } from '@/components/home/AskCartora';
import { BudgetCard } from '@/components/home/BudgetCard';
import { QuickActions } from '@/components/home/QuickActions';
import { RecentReceipts } from '@/components/home/RecentReceipts';
import { RestockSuggestions } from '@/components/home/RestockSuggestions';
import { SpendingSummary } from '@/components/home/SpendingSummary';
import { Usuals } from '@/components/home/Usuals';
import { SimBadge } from '@/components/ui/SimBadge';
import { useDataStore } from '@/lib/store/data-store';
import { useProductStats } from '@/lib/store/selectors';

function greeting(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const name = useDataStore((s) => s.profile.name);
  const isDemo = useDataStore((s) => s.isDemo);
  const stats = useProductStats();
  const now = new Date();

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <ScrollView contentContainerClassName="pb-10">
        <View className="flex-row items-center justify-between px-5 py-3">
          <View>
            <Text className="font-display-bold text-[21px] tracking-[-0.84px] text-foreground">
              cartora<Text className="text-accent">.</Text>
            </Text>
            <Text className="mt-0.5 font-sans-semibold text-[11px] uppercase tracking-[1.43px] text-muted-foreground">
              {now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </Text>
          </View>
          {isDemo ? <SimBadge label="Demo data" /> : null}
        </View>

        <View className="px-5 pb-5 pt-3">
          <Text className="font-sans text-[15px] text-muted-foreground">
            {greeting(now.getHours())}, {name}
          </Text>
          <Text
            accessibilityRole="header"
            className="mt-1 font-display text-[34px] leading-[36px] tracking-[-1.5px] text-foreground">
            Your money,{'\n'}made clearer.
          </Text>
        </View>

        <View className="gap-6 px-4">
          <SpendingSummary />
          <QuickActions />
        </View>

        <View className="gap-9 px-5 pt-8">
          <BudgetCard />
          <RecentReceipts />
          <RestockSuggestions stats={stats} />
          <Usuals stats={stats} />
          <AskCartora />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
