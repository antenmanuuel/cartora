import { render, screen } from '@testing-library/react-native';

import { PlaceholderScreen } from '../PlaceholderScreen';

describe('<PlaceholderScreen />', () => {
  test('shows the title as a header and the description', async () => {
    await render(<PlaceholderScreen title="Receipts" description="Your receipt library." />);

    expect(screen.getByRole('header', { name: 'Receipts' })).toBeOnTheScreen();
    expect(screen.getByText('Your receipt library.')).toBeOnTheScreen();
  });

  test('labels itself as not built yet', async () => {
    await render(<PlaceholderScreen title="Receipts" description="…" />);

    expect(screen.getByText('Not built yet')).toBeOnTheScreen();
  });
});
