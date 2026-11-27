import { render, screen } from '@testing-library/react-native';

import { MerchantAvatar, avatarColorIndex } from '../MerchantAvatar';

describe('avatarColorIndex', () => {
  test('is stable for the same merchant regardless of case or spacing', () => {
    expect(avatarColorIndex('WALMART')).toBe(avatarColorIndex('Walmart'));
    expect(avatarColorIndex('  Trader Joe’s ')).toBe(avatarColorIndex('trader joe’s'));
  });

  test('always picks one of the six chart fills', () => {
    for (const name of ['', 'A', 'Kumo Ramen House', '東京 ストア', 'Épicerie Ñandú']) {
      const index = avatarColorIndex(name);
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(6);
    }
  });
});

describe('<MerchantAvatar />', () => {
  test('shows the merchant initials', async () => {
    await render(<MerchantAvatar name="Sunrise Halal Mkt" />);

    expect(screen.getByText('SH', { includeHiddenElements: true })).toBeTruthy();
  });

  test('is hidden from screen readers, since the row already names the merchant', async () => {
    await render(<MerchantAvatar name="Sunrise Halal Mkt" />);

    expect(screen.queryByText('SH')).toBeNull();
  });
});
