import { render, screen } from '@testing-library/react-native';

import { Progress, progressTone } from '../Progress';

describe('progressTone', () => {
  test.each([
    [0, 'normal'],
    [0.85, 'normal'],
    [0.851, 'warning'],
    [1, 'warning'],
    [1.0001, 'over'],
    [2.4, 'over'],
  ])('%s → %s', (ratio, tone) => {
    expect(progressTone(ratio)).toBe(tone);
  });
});

describe('<Progress />', () => {
  test('reports the real percentage even when over budget', async () => {
    await render(<Progress ratio={1.12} accessibilityLabel="Groceries budget" />);

    const bar = screen.getByRole('progressbar', { name: 'Groceries budget' });
    expect(bar).toHaveAccessibilityValue({ text: '112%' });
  });
});
