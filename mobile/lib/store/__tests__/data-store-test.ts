import { useDataStore } from '../data-store';

test('starts in demo mode with the seed loaded', () => {
  const state = useDataStore.getState();
  expect(state.isDemo).toBe(true);
  expect(state.receipts.length).toBeGreaterThanOrEqual(60);
  expect(state.profile.currency).toBe('USD');
});
