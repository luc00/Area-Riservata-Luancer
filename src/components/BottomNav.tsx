import React from 'react';
import { Briefcase, Inbox, Menu, Users } from 'lucide-react';
import type { SectionTab } from '../types/agency';

interface BottomNavProps {
  activeTab: SectionTab;
  onSelectTab: (tab: SectionTab) => void;
  onOpenMore: () => void;
  isMoreOpen: boolean;
  requestsBadgeCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenMore,
  isMoreOpen,
  requestsBadgeCount,
}) => {
  const isSecondaryActive =
    activeTab === 'contratti' || activeTab === 'agenda' || activeTab === 'modelli_ai';

  return (
    <nav
      aria-label="Navigazione principale mobile"
      className="fixed bottom-0 left-0 right-0 z-30 md:hidden bg-[#FAFBF9]/95 backdrop-blur-md border-t border-[#D0D3CE] pb-safe"
    >
      <div className="grid grid-cols-4 h-[60px]">
        <button
          type="button"
          onClick={() => onSelectTab('richieste')}
          aria-current={activeTab === 'richieste' && !isMoreOpen ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
            activeTab === 'richieste' && !isMoreOpen
              ? 'text-[#111111] font-semibold'
              : 'text-[#666B64]'
          }`}
        >
          <div className="relative">
            <Inbox className="w-5 h-5" strokeWidth={activeTab === 'richieste' ? 2.2 : 1.7} />
            {requestsBadgeCount > 0 && (
              <span
                aria-label={`${requestsBadgeCount} richieste`}
                className="font-mono-tabular absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 bg-[#5F745C] text-white text-[10px] font-semibold rounded-[2px] flex items-center justify-center"
              >
                {requestsBadgeCount}
              </span>
            )}
          </div>
          <span className="text-[10px] uppercase tracking-[0.12em]">RICHIESTE</span>
          {activeTab === 'richieste' && !isMoreOpen && (
            <span className="absolute top-0 left-4 right-4 h-[2px] bg-[#111111]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('progetti')}
          aria-current={activeTab === 'progetti' && !isMoreOpen ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
            activeTab === 'progetti' && !isMoreOpen
              ? 'text-[#111111] font-semibold'
              : 'text-[#666B64]'
          }`}
        >
          <Briefcase className="w-5 h-5" strokeWidth={activeTab === 'progetti' ? 2.2 : 1.7} />
          <span className="text-[10px] uppercase tracking-[0.12em]">PROGETTI</span>
          {activeTab === 'progetti' && !isMoreOpen && (
            <span className="absolute top-0 left-4 right-4 h-[2px] bg-[#111111]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('clienti')}
          aria-current={activeTab === 'clienti' && !isMoreOpen ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
            activeTab === 'clienti' && !isMoreOpen
              ? 'text-[#111111] font-semibold'
              : 'text-[#666B64]'
          }`}
        >
          <Users className="w-5 h-5" strokeWidth={activeTab === 'clienti' ? 2.2 : 1.7} />
          <span className="text-[10px] uppercase tracking-[0.12em]">CLIENTI</span>
          {activeTab === 'clienti' && !isMoreOpen && (
            <span className="absolute top-0 left-4 right-4 h-[2px] bg-[#111111]" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenMore}
          aria-expanded={isMoreOpen}
          className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
            isMoreOpen || isSecondaryActive
              ? 'text-[#111111] font-semibold'
              : 'text-[#666B64]'
          }`}
        >
          <Menu className="w-5 h-5" strokeWidth={isMoreOpen || isSecondaryActive ? 2.2 : 1.7} />
          <span className="text-[10px] uppercase tracking-[0.12em]">ALTRO</span>
          {(isMoreOpen || isSecondaryActive) && (
            <span className="absolute top-0 left-4 right-4 h-[2px] bg-[#111111]" />
          )}
        </button>
      </div>
    </nav>
  );
};
