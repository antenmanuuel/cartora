import { render, screen } from '@testing-library/react-native';

import { Delta, formatChange } from '../Delta';

describe('formatChange', () => {
  test.each([
    [0.123, '↑ 12% vs previous'],
    [-0.2, '↓ 20% vs previous'],
    [0, '↑ 0% vs previous'],
    [null, 'No prior data'],
  ])('%s → %s', (change, text) => {
    expect(formatChange(change)).toBe(text);
  });
});

test('<Delta /> renders the formatted change', async () => {
  await render(<Delta change={-0.05} />);
  expect(screen.getByText('↓ 5% vs previous')).toBeOnTheScreen();
});
