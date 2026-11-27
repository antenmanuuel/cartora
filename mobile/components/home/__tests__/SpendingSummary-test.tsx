import { fireEvent, render, screen } from '@testing-library/react-native';

import { periodRange, sumSpend } from '@/lib/domain/analytics';
import { formatMoney } from '@/lib/domain/money';
import { useDataStore } from '@/lib/store/data-store';

import { SpendingSummary } from '../SpendingSummary';

const spentIn = (period: 'week' | 'month') => {
  const { receipts, profile } = useDataStore.getState();
  return formatMoney(sumSpend(receipts, { currency: profile.currency, range: periodRange(period).current }), profile.currency);
};

describe('<SpendingSummary />', () => {
  test('shows this month’s spending from the analytics selectors', async () => {
    await render(<SpendingSummary />);

    expect(screen.getByText('This month')).toBeOnTheScreen();
    expect(screen.getByLabelText(`Spent ${spentIn('month')}`)).toBeOnTheScreen();
  });

  test('switches to this week', async () => {
    await render(<SpendingSummary />);

    await fireEvent.press(screen.getByRole('tab', { name: 'Week' }));

    expect(screen.getByRole('tab', { name: 'Week' })).toBeSelected();
    expect(screen.getByText('This week')).toBeOnTheScreen();
    expect(screen.getByLabelText(`Spent ${spentIn('week')}`)).toBeOnTheScreen();
  });
});
