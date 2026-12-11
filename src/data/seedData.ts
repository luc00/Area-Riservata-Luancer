import { DEFAULT_PACKAGES } from '../lib/pricing';
import type { AgencyStoreState } from '../types/agency';

export function createEmptyAgencyState(): AgencyStoreState {
  return {
    packages: DEFAULT_PACKAGES.map((pkg) => ({ ...pkg })),
    requests: [],
    projects: [],
    clients: [],
    contracts: [],
    agenda: [],
    lastSyncedAt: new Date().toISOString(),
  };
}
