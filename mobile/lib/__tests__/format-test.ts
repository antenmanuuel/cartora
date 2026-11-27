import { initials } from '../format';

describe('initials', () => {
  test.each([
    ['Trader Joe’s', 'TJ'],
    ['costco', 'C'],
    ['Kumo Ramen House', 'KR'],
    ['  extra   spaces  ', 'ES'],
  ])('%s → %s', (name, expected) => {
    expect(initials(name)).toBe(expected);
  });

  test('skips words without letters or digits, like store numbers after #', () => {
    expect(initials('WALMART #1234')).toBe('W1');
    expect(initials('WAL-MART - #')).toBe('W');
  });

  test('handles non-Latin merchant names', () => {
    expect(initials('Épicerie Ñandú')).toBe('ÉÑ');
    expect(initials('東京 ストア')).toBe('東ス');
  });

  test('falls back to ? when nothing is usable', () => {
    expect(initials('')).toBe('?');
    expect(initials('  ---  ')).toBe('?');
  });
});
