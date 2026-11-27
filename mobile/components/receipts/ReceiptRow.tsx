import { Text } from 'react-native';

import { MerchantAvatar } from '@/components/ui/MerchantAvatar';
import { Row } from '@/components/ui/Row';
import { total } from '@/lib/domain/analytics';
import { formatMoney } from '@/lib/domain/money';
import type { Receipt } from '@/lib/domain/types';
import { cx } from '@/lib/cx';

// Fractional quantities (fuel by the gallon) count as one item.
export function itemCount(receipt: Receipt): number {
  return receipt.items.reduce((sum, item) => {
    const qty = Math.abs(item.qty);
    return sum + (Number.isInteger(qty) ? qty : 1);
  }, 0);
}

export function receiptSubtitle(receipt: Receipt): string {
  const date = new Date(receipt.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const count = itemCount(receipt);
  return [date, `${count} item${count === 1 ? '' : 's'}`, receipt.isRefund ? 'Refund' : null]
    .filter(Boolean)
    .join(' · ');
}

type Props = {
  receipt: Receipt;
  merchantName: string;
};

export function ReceiptRow({ receipt, merchantName }: Props) {
  const amount = formatMoney(total(receipt), receipt.currency);
  const subtitle = receiptSubtitle(receipt);
  return (
    <Row
      title={merchantName}
      subtitle={subtitle}
      strongTitle
      left={<MerchantAvatar name={merchantName} />}
      accessibilityLabel={`${merchantName}, ${subtitle}, ${amount}`}
      right={
        <Text
          style={{ fontVariant: ['tabular-nums'] }}
          className={cx(
            'font-display text-base tracking-[-0.4px]',
            receipt.isRefund ? 'text-positive' : 'text-foreground',
          )}>
          {amount}
        </Text>
      }
    />
  );
}
