import { create } from 'zustand';

import { buildSeed, type SeedData } from '../demo/seed';
import type { CurrencyCode } from '../domain/types';

export type Profile = { name: string; currency: CurrencyCode };

type DataState = SeedData & { profile: Profile; isDemo: boolean };

// In memory for now: the demo seed is rebuilt on launch. Persistence arrives with editing.
export const useDataStore = create<DataState>()(() => ({
  ...buildSeed(),
  profile: { name: 'Alex', currency: 'USD' },
  isDemo: true,
}));
