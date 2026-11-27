import { restockSubtitle } from '../RestockSuggestions';

describe('restockSubtitle', () => {
  test.each([
    [7, 9, 'Every 7 days · last bought 9 days ago'],
    [1, 1, 'Every day · last bought yesterday'],
    [3, 0, 'Every 3 days · last bought today'],
  ])('every %i days, last %i days ago', (interval, since, text) => {
    expect(restockSubtitle(interval, since)).toBe(text);
  });
});
