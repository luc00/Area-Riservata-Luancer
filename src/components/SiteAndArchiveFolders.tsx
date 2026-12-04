import React from 'react';
import {
  Archive,
  ArrowUpRight,
  Globe,
  LayoutGrid,
  LogOut,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { LUANCER_SITE_LINKS, TEMPLATE_CREDITS } from '../data/desktopFolders';
import type { ClientRequest, RequestStatus } from '../types/agency';
import { formatEuro } from '../lib/pricing';

interface SiteLinksFolderProps {
  sessionEmail: string | null;
  isSyncing: boolean;
  lastSyncedAt: string;
  onSyncNow: () => void;
}

export const SiteLinksFolderContent: React.FC<SiteLinksFolderProps> = ({
  sessionEmail,
  isSyncing,
  lastSyncedAt,
  onSyncNow,
}) => {
  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#D0D3CE] rounded-[4px] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#111111]">
            STATO CONNESSIONE LIVE
          </div>
          <p className="text-xs text-[#4A4E48] mt-1">
            Account titolare: <span className="font-semibold text-[#111111]">{sessionEmail}</span>
            {' · '}
            Ultimo aggiornamento:{' '}
            <span className="font-mono-tabular">
              {new Date(lastSyncedAt).toLocaleTimeString('it-IT', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onSyncNow}
          disabled={isSyncing}
          className="min-h-[44px] px-4 bg-[#111111] hover:bg-[#262626] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.14em] rounded-[3px] flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <RefreshCw
            className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{isSyncing ? 'Sincronizzazione...' : 'Sincronizza ora'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {LUANCER_SITE_LINKS.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white border border-[#D0D3CE] hover:border-[#111111] rounded-[4px] p-4 flex flex-col justify-between gap-3 transition-colors group"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5F745C]">
                  {item.tag}
                </span>
                <ArrowUpRight
                  className="w-4 h-4 text-[#5B6059] group-hover:text-[#111111]"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-1.5 text-sm font-semibold text-[#111111] flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#5B6059] shrink-0" aria-hidden="true" />
                <span>{item.title}</span>
              </h3>
              <p className="mt-1 text-xs text-[#4A4E48] leading-relaxed">{item.subtitle}</p>
            </div>
            <div className="text-[11px] font-mono-tabular text-[#5B6059] truncate">
              {item.url}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

interface ArchiveAndInfoFolderProps {
  archivedRequests: ClientRequest[];
  onReopenRequest: (requestId: string, status: RequestStatus) => void;
  onResetDesktopLayout: () => void;
  onLogout: () => void;
}

export const ArchiveAndInfoFolderContent: React.FC<ArchiveAndInfoFolderProps> = ({
  archivedRequests,
  onReopenRequest,
  onResetDesktopLayout,
  onLogout,
}) => {
  return (
    <div className="space-y-6">
      {/* Archived Requests */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#111111] flex items-center gap-2">
            <Archive className="w-4 h-4 text-[#5B6059]" aria-hidden="true" />
            <span>RICHIESTE ARCHIVIATE ({archivedRequests.length})</span>
          </h3>
        </div>

        {archivedRequests.length === 0 ? (
          <div className="bg-white border border-[#D0D3CE] rounded-[4px] p-5 text-xs text-[#5B6059]">
            Nessuna richiesta archiviata al momento.
          </div>
        ) : (
          <div className="space-y-2.5">
            {archivedRequests.map((req) => (
              <div
                key={req.id}
                className="bg-white border border-[#D0D3CE] rounded-[4px] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#111111]">{req.clientName}</div>
                  <div className="text-xs text-[#5B6059] mt-0.5">
                    {req.packageName} &middot; {formatEuro(req.appliedPrice)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onReopenRequest(req.id, 'in_valutazione')}
                  className="min-h-[44px] px-3.5 bg-[#FAFBF9] border border-[#D0D3CE] hover:border-[#111111] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111] rounded-[3px] flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Ripristina in valutazione</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Workspace Controls */}
      <section className="bg-white border border-[#D0D3CE] rounded-[4px] p-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#111111]">
          GESTIONE SCRIVANIA &amp; SESSIONE
        </h3>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onResetDesktopLayout}
            className="flex-1 min-h-[44px] px-4 bg-[#FAFBF9] border border-[#D0D3CE] hover:border-[#111111] text-xs font-semibold uppercase tracking-[0.12em] text-[#111111] rounded-[3px] flex items-center justify-center gap-2 cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            <span>Ripristina disposizione icone</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="flex-1 min-h-[44px] px-4 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Esci dall&apos;Area Riservata</span>
          </button>
        </div>
      </section>

      {/* Discrete Template Reference Credit */}
      <section className="border-t border-[#D0D3CE] pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#5B6059]">
        <span>{TEMPLATE_CREDITS.note}</span>
        <a
          href={TEMPLATE_CREDITS.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-[#111111] hover:underline shrink-0"
        >
          <span>Template: {TEMPLATE_CREDITS.name}</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </section>
    </div>
  );
};
