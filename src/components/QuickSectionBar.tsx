import React, { useEffect, useRef } from 'react';
import type { SectionTab } from '../types/agency';

interface QuickSectionBarProps {
  activeTab: SectionTab;
  onSelectTab: (tab: SectionTab) => void;
  requestsCount: number;
}

const SECTIONS: { id: SectionTab; label: string }[] = [
  { id: 'richieste', label: 'RICHIESTE' },
  { id: 'progetti', label: 'PROGETTI' },
  { id: 'clienti', label: 'CLIENTI' },
  { id: 'contratti', label: 'CONTRATTI' },
  { id: 'agenda', label: 'AGENDA' },
  { id: 'modelli_ai', label: 'MODELLI AI' },
];

export const QuickSectionBar: React.FC<QuickSectionBarProps> = ({
  activeTab,
  onSelectTab,
  requestsCount,
}) => {
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const el = buttonRefs.current[activeTab];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeTab]);

  return (
    <nav
      aria-label="Sezioni rapide Area Riservata"
      className="bg-[#F2F3F1] border-b border-[#D0D3CE]"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {SECTIONS.map((sec) => {
          const isActive = activeTab === sec.id;
          return (
            <button
              key={sec.id}
              ref={(node) => {
                buttonRefs.current[sec.id] = node;
              }}
              type="button"
              onClick={() => onSelectTab(sec.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[40px] px-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] rounded-[3px] border transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer ${
                isActive
                  ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                  : 'bg-[#FAFBF9] text-[#4A4E48] border-[#D0D3CE] hover:border-[#111111] hover:text-[#111111]'
              }`}
            >
              <span>{sec.label}</span>
              {sec.id === 'richieste' && (
                <span
                  className={`font-mono-tabular text-[10px] px-1.5 py-0.5 rounded-[2px] ${
                    isActive
                      ? 'bg-[#6B8068] text-white'
                      : 'bg-[#E6E8E5] text-[#111111]'
                  }`}
                >
                  {requestsCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
