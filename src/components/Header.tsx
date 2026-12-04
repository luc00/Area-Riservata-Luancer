import React, { useState } from 'react';
import { Download, LogOut, RefreshCw, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface HeaderProps {
  isSyncing: boolean;
  onSyncNow: () => void;
  onLogout: () => void;
  onLogoClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isSyncing,
  onSyncNow,
  onLogout,
  onLogoClick,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 h-[44px] bg-white/65 backdrop-blur-xl border-b border-black/10">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onLogoClick}
            className="text-left focus-visible:outline-2 focus-visible:outline-[#0066FF] rounded-xs whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Torna alla scrivania LUANCER & CO."
          >
            <span className="font-display text-lg sm:text-xl font-semibold tracking-[0.05em] text-[#111111]">
              LUANCER <span className="text-[#5F745C]">&amp; CO.</span>
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onSyncNow}
              disabled={isSyncing}
              className="min-h-[34px] px-2.5 text-[11px] font-medium text-[#3A3D39] hover:text-[#111111] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              aria-label="Sincronizza con luancerco.it"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {isSyncing ? 'Aggiorno...' : 'Sincronizza'}
              </span>
            </button>

            {!isInstalled && isInstallable && (
              <button
                type="button"
                onClick={install}
                className="min-h-[34px] px-2.5 text-[11px] font-medium text-[#111111] hover:underline flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                aria-label="Installa app su smartphone"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Installa</span>
              </button>
            )}

            {!isInstalled && !isInstallable && isIOS && (
              <button
                type="button"
                onClick={() => setShowIOSGuide(true)}
                className="min-h-[34px] px-2.5 text-[11px] font-medium text-[#111111] hover:underline flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Installa</span>
              </button>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="min-h-[34px] px-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111] hover:text-[#0066FF] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Esci</span>
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm bg-[#FAFBF9] border border-[#D0D3CE] rounded-[8px] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2
                id="ios-install-title"
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#111111]"
              >
                Installa su iPhone / iPad
              </h2>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 flex items-center justify-center text-[#5B6059] hover:text-[#111111] cursor-pointer"
                aria-label="Chiudi guida installazione iOS"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="mt-3 space-y-2 text-sm text-[#3A3D39] leading-relaxed">
              <li>1. Tocca l&apos;icona <strong>Condividi</strong> nella barra di Safari.</li>
              <li>2. Scorri e seleziona <strong>Aggiungi alla schermata Home</strong>.</li>
              <li>3. Conferma con <strong>Aggiungi</strong> in alto a destra.</li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full min-h-[44px] bg-[#111111] text-white text-xs font-semibold uppercase tracking-[0.15em] rounded-[4px] cursor-pointer"
            >
              Ho capito
            </button>
          </div>
        </div>
      )}
    </>
  );
};
