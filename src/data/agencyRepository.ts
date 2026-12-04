import type { AgencyStoreState } from '../types/agency';
import { SEED_AGENCY_STATE } from './seedData';

const STORAGE_KEY = 'luancer_co_area_riservata_v1';
const CHANNEL_NAME = 'luancer_co_realtime_sync';

/**
 * Clean data adapter interface ready to swap with Supabase or Firebase Firestore
 * shared with the public luancerco.it website for real-time synchronization.
 */
export interface AgencyDataAdapter {
  readonly mode: 'localStorage' | 'supabase' | 'firebase';
  loadState(): AgencyStoreState;
  saveState(state: AgencyStoreState): void;
  resetDemoState(): AgencyStoreState;
  subscribe(onExternalUpdate: (state: AgencyStoreState) => void): () => void;
}

class LocalStorageAgencyAdapter implements AgencyDataAdapter {
  readonly mode = 'localStorage' as const;
  private channel: BroadcastChannel | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
    }
  }

  loadState(): AgencyStoreState {
    if (typeof window === 'undefined') {
      return SEED_AGENCY_STATE;
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        this.saveState(SEED_AGENCY_STATE);
        return SEED_AGENCY_STATE;
      }
      const parsed = JSON.parse(raw) as Partial<AgencyStoreState>;
      return {
        packages: parsed.packages?.length ? parsed.packages : SEED_AGENCY_STATE.packages,
        requests: Array.isArray(parsed.requests) ? parsed.requests : SEED_AGENCY_STATE.requests,
        projects: Array.isArray(parsed.projects) ? parsed.projects : SEED_AGENCY_STATE.projects,
        clients: Array.isArray(parsed.clients) ? parsed.clients : SEED_AGENCY_STATE.clients,
        contracts: Array.isArray(parsed.contracts) ? parsed.contracts : SEED_AGENCY_STATE.contracts,
        agenda: Array.isArray(parsed.agenda) ? parsed.agenda : SEED_AGENCY_STATE.agenda,
        lastSyncedAt: parsed.lastSyncedAt ?? new Date().toISOString(),
      };
    } catch {
      return SEED_AGENCY_STATE;
    }
  }

  saveState(state: AgencyStoreState): void {
    if (typeof window === 'undefined') return;
    const stamped: AgencyStoreState = {
      ...state,
      lastSyncedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
    if (this.channel) {
      this.channel.postMessage(stamped);
    }
  }

  resetDemoState(): AgencyStoreState {
    const fresh: AgencyStoreState = {
      ...SEED_AGENCY_STATE,
      lastSyncedAt: new Date().toISOString(),
    };
    this.saveState(fresh);
    return fresh;
  }

  subscribe(onExternalUpdate: (state: AgencyStoreState) => void): () => void {
    if (typeof window === 'undefined') {
      return () => {};
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          onExternalUpdate(JSON.parse(event.newValue) as AgencyStoreState);
        } catch {
          // ignore malformed external event
        }
      }
    };

    const handleBroadcast = (event: MessageEvent<AgencyStoreState>) => {
      if (event.data) {
        onExternalUpdate(event.data);
      }
    };

    window.addEventListener('storage', handleStorage);
    this.channel?.addEventListener('message', handleBroadcast);

    return () => {
      window.removeEventListener('storage', handleStorage);
      this.channel?.removeEventListener('message', handleBroadcast);
    };
  }
}

export const agencyRepository: AgencyDataAdapter = new LocalStorageAgencyAdapter();
