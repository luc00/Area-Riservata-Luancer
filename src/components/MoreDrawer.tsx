import React from 'react';
import { Calendar, Download, FileSignature, RefreshCw, Sparkles, X } from 'lucide-react';
import type { SectionTab } from '../types/agency';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface MoreDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: SectionTab;
  onSelectTab: (tab: SectionTab) => void;
  onSyncNow: () => void;
  contractsPendingCount: number;
  agendaPendingCount: number;
}

export const MoreDrawer: React.FC<MoreDrawerProps> = ({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  onSyncNow,
  contractsPendingCount,
  agendaPendingCount,
}) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();

  if (!isOpen) return null;

  const handleNavigate = (tab: SectionTab) => {
    onSelectTab(tab);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="altro-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAFBF9] border-t md:border border-[#D0D3CE] rounded-t-[8px] md:rounded-[4px] p-5 pb-8 md:pb-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[#D0D3CE] rounded-full mx-auto mb-4 md:hidden" />

        <div className="flex items-center justify-between border-b border-[#D0D3CE] pb-3">
          <div>
            <h2
              id="altro-drawer-title"
              className="text-xs font-semibold uppercase tracking-[0.18em] text-[#111111]"
            >
              ALTRE SEZIONI OPERATIVE
            </h2>
            <p className="text-xs text-[#5B6059] mt-0.5">
              Accesso rapido a contratti, agenda e assistente AI
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#5B6059] hover:text-[#111111] cursor-pointer"
            aria-label="Chiudi menu Altro"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          <button
            type="button"
            onClick={() => handleNavigate('contratti')}
            className={`w-full min-h-[54px] px-4 border rounded-[3px] flex items-center justify-between text-left transition-colors cursor-pointer ${
              activeTab === 'contratti'
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-white text-[#111111] border-[#D0D3CE] hover:border-[#111111]'
            }`}
          >
            <div className="flex items-center gap-3">
              <FileSignature className="w-4 h-4 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.15em]">CONTRATTI</div>
                <div
                  className={`text-xs ${
                    activeTab === 'contratti' ? 'text-neutral-300' : 'text-[#5B6059]'
                  }`}
                >
                  Da inviare, inviati e firmati
                </div>
              </div>
            </div>
            <span className="font-mono-tabular text-xs font-medium">
              {contractsPendingCount} in attesa
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('agenda')}
            className={`w-full min-h-[54px] px-4 border rounded-[3px] flex items-center justify-between text-left transition-colors cursor-pointer ${
              activeTab === 'agenda'
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-white text-[#111111] border-[#D0D3CE] hover:border-[#111111]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.15em]">AGENDA</div>
                <div
                  className={`text-xs ${
                    activeTab === 'agenda' ? 'text-neutral-300' : 'text-[#5B6059]'
                  }`}
                >
                  Call conoscitive, scadenze e consegne
                </div>
              </div>
            </div>
            <span className="font-mono-tabular text-xs font-medium">
              {agendaPendingCount} attivi
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('modelli_ai')}
            className={`w-full min-h-[54px] px-4 border rounded-[3px] flex items-center justify-between text-left transition-colors cursor-pointer ${
              activeTab === 'modelli_ai'
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-white text-[#111111] border-[#D0D3CE] hover:border-[#111111]'
            }`}
          >
            <div className="flex items-center gap-3">
              <Sparkles className="w-4 h-4 shrink-0 text-[#6B8068]" aria-hidden="true" />
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.15em]">MODELLI AI</div>
                <div
                  className={`text-xs ${
                    activeTab === 'modelli_ai' ? 'text-neutral-300' : 'text-[#5B6059]'
                  }`}
                >
                  Messaggi WhatsApp, preventivi e brief
                </div>
              </div>
            </div>
            <span className="text-[11px] uppercase tracking-[0.12em] font-semibold">Apri</span>
          </button>
        </div>

        <div className="mt-5 pt-4 border-t border-[#D0D3CE] space-y-2">
          {!isInstalled && isInstallable && (
            <button
              type="button"
              onClick={async () => {
                await install();
                onClose();
              }}
              className="w-full min-h-[44px] px-4 bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.15em] rounded-[3px] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Installa PWA sul Telefono</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onSyncNow();
              onClose();
            }}
            className="w-full min-h-[44px] px-4 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[#3A3D39] text-xs font-semibold uppercase tracking-[0.14em] rounded-[3px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sincronizza con luancerco.it</span>
          </button>
        </div>
      </div>
    </div>
  );
};
