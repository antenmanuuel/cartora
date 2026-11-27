import { useMemo } from 'react';

import { ReceiptRow } from '@/components/receipts/ReceiptRow';
import { List } from '@/components/ui/List';
import { Section } from '@/components/ui/Section';
import { SeeAll } from '@/components/ui/SeeAll';
import { useDataStore } from '@/lib/store/data-store';
import { useMerchantNames } from '@/lib/store/selectors';

export function RecentReceipts({ limit = 4 }: { limit?: number }) {
  const receipts = useDataStore((s) => s.receipts);
  const names = useMerchantNames();
  const recent = useMemo(
    () => [...receipts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit),
    [receipts, limit],
  );

  return (
    <Section title="Recent receipts" action={<SeeAll href="/receipts" />}>
      <List>
        {recent.map((r) => (
          <ReceiptRow key={r.id} receipt={r} merchantName={names.get(r.merchantId) ?? 'Unknown merchant'} />
        ))}
      </List>
    </Section>
  );
}
