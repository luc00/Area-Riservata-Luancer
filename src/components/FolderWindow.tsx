import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import type { DesktopFolderConfig } from '../data/desktopFolders';

interface FolderWindowProps {
  folder: DesktopFolderConfig | null;
  onClose: () => void;
  children: React.ReactNode;
}

export const FolderWindow: React.FC<FolderWindowProps> = ({
  folder,
  onClose,
  children,
}) => {
  useEffect(() => {
    if (!folder) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [folder, onClose]);

  if (!folder) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end md:items-center justify-center bg-black/35 backdrop-blur-[2px] md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="folder-window-title"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-4xl max-h-[90dvh] md:max-h-[84vh] bg-[#FAFBF9]/95 backdrop-blur-xl border-t md:border border-[#D0D3CE] rounded-t-[20px] md:rounded-[12px] shadow-[0_24px_70px_rgba(0,0,0,0.24)] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        data-testid={`folder-window-${folder.id}`}
      >
        {/* Mobile bottom-sheet grab bar */}
        <div className="md:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <span className="w-10 h-1 rounded-full bg-[#C6C9C3]" aria-hidden="true" />
        </div>

        {/* OS Window Titlebar */}
        <header className="px-4 sm:px-6 py-3 border-b border-[#D0D3CE] bg-white/80 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="hidden sm:flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onClose}
                aria-label={`Chiudi finestra ${folder.windowTitle}`}
                className="w-3 h-3 rounded-full bg-[#FF5F57] border border-black/10 hover:brightness-90 cursor-pointer"
              />
              <span className="w-3 h-3 rounded-full bg-[#FEBC2E] border border-black/10" aria-hidden="true" />
              <span className="w-3 h-3 rounded-full bg-[#28C840] border border-black/10" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <h2
                id="folder-window-title"
                className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#111111] truncate"
              >
                {folder.windowTitle}
              </h2>
              <p className="text-[11px] text-[#5B6059] truncate hidden sm:block">
                {folder.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-3 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[#111111] text-[11px] font-semibold uppercase tracking-[0.12em] rounded-[4px] flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Chiudi</span>
          </button>
        </header>

        {/* Window Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 pb-8">
          {children}
        </div>
      </div>
    </div>
  );
};
