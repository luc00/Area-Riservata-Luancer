import type { AgencyStoreState, AgendaEvent } from '../types/agency';
import { createEmptyAgencyState } from './seedData';

const STORAGE_KEY = 'luancer_co_area_riservata_v1';
const LEGACY_SEED_AGENDA_IDS = new Set(['agd_01', 'agd_02', 'agd_03']);

function sanitizeAgenda(raw: unknown): AgendaEvent[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is AgendaEvent => {
    if (!item || typeof item !== 'object') return false;
    const ev = item as Partial<AgendaEvent>;
    if (typeof ev.id !== 'string' || LEGACY_SEED_AGENDA_IDS.has(ev.id)) {
      return false;
    }
    return typeof ev.title === 'string' && typeof ev.clientName === 'string';
  });
}

export interface AgencyDataAdapter {
  readonly mode: 'localStorage' | 'supabase';
  loadAgenda(): AgendaEvent[];
  saveAgenda(agenda: AgendaEvent[]): void;
  loadState(): AgencyStoreState;
  saveState(state: AgencyStoreState): void;
}

class LocalStorageAgencyAdapter implements AgencyDataAdapter {
  readonly mode = 'localStorage' as const;

  loadAgenda(): AgendaEvent[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as Partial<AgencyStoreState>;
      const cleanAgenda = sanitizeAgenda(parsed.agenda);
      // Purge any legacy seed records from localStorage immediately
      if (
        (Array.isArray(parsed.requests) && parsed.requests.length > 0) ||
        (Array.isArray(parsed.agenda) && cleanAgenda.length !== parsed.agenda.length)
      ) {
        this.saveAgenda(cleanAgenda);
      }
      return cleanAgenda;
    } catch {
      return [];
    }
  }

  saveAgenda(agenda: AgendaEvent[]): void {
    if (typeof window === 'undefined') return;
    try {
      const clean: AgencyStoreState = {
        ...createEmptyAgencyState(),
        agenda: sanitizeAgenda(agenda),
        lastSyncedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // ignore storage quota errors
    }
  }

  loadState(): AgencyStoreState {
    const empty = createEmptyAgencyState();
    return {
      ...empty,
      agenda: this.loadAgenda(),
    };
  }

  saveState(state: AgencyStoreState): void {
    this.saveAgenda(state.agenda);
  }
}

export const agencyRepository: AgencyDataAdapter = new LocalStorageAgencyAdapter();
