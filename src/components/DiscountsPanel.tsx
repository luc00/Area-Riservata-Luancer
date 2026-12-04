import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Percent } from 'lucide-react';
import type { AgencyPackage, PackageId } from '../types/agency';
import {
  calculateDiscountedPrice,
  clampDiscountPercent,
  formatEuro,
} from '../lib/pricing';

interface DiscountsPanelProps {
  packages: AgencyPackage[];
  onSaveDiscount: (packageId: PackageId, discountPercent: number) => void;
  defaultExpanded?: boolean;
  hideToggleHeader?: boolean;
}

export const DiscountsPanel: React.FC<DiscountsPanelProps> = ({
  packages,
  onSaveDiscount,
  defaultExpanded = false,
  hideToggleHeader = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded || hideToggleHeader);
  const [draftDiscounts, setDraftDiscounts] = useState<Record<string, string>>({});
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  useEffect(() => {
    const initial: Record<string, string> = {};
    for (const pkg of packages) {
      initial[pkg.id] = String(pkg.discountPercent);
    }
    setDraftDiscounts(initial);
  }, [packages]);

  const activeDiscountsCount = packages.filter((p) => p.discountPercent > 0).length;
  const showContent = hideToggleHeader || isExpanded;

  const handleSave = (pkgId: PackageId) => {
    const clamped = clampDiscountPercent(draftDiscounts[pkgId] ?? 0);
    setDraftDiscounts((prev) => ({ ...prev, [pkgId]: String(clamped) }));
    onSaveDiscount(pkgId, clamped);
    setSavedNoticeId(pkgId);
    window.setTimeout(() => {
      setSavedNoticeId((curr) => (curr === pkgId ? null : curr));
    }, 1800);
  };

  const handleRemove = (pkgId: PackageId) => {
    setDraftDiscounts((prev) => ({ ...prev, [pkgId]: '0' }));
    onSaveDiscount(pkgId, 0);
    setSavedNoticeId(pkgId);
    window.setTimeout(() => {
      setSavedNoticeId((curr) => (curr === pkgId ? null : curr));
    }, 1800);
  };

  return (
    <section
      aria-labelledby={hideToggleHeader ? undefined : 'discounts-heading'}
      className={
        hideToggleHeader
          ? ''
          : 'bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px]'
      }
    >
      {!hideToggleHeader && (
        <button
          type="button"
          onClick={() => setIsExpanded((v) => !v)}
          aria-expanded={isExpanded}
          aria-controls="discounts-content"
          className="w-full min-h-[52px] px-4 sm:px-5 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#F2F3F1]/70 transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Percent className="w-4 h-4 text-[#5F745C] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2
                id="discounts-heading"
                className="text-xs font-semibold uppercase tracking-[0.16em] text-[#111111]"
              >
                % SCONTI SUI PACCHETTI
              </h2>
              <p className="text-xs text-[#5B6059] mt-0.5 truncate">
                {activeDiscountsCount === 0
                  ? 'Nessuno sconto attivo sui nuovi preventivi'
                  : `${activeDiscountsCount} ${
                      activeDiscountsCount === 1 ? 'sconto attivo' : 'sconti attivi'
                    } su luancerco.it`}
              </p>
            </div>
          </div>

          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111] shrink-0">
            <span>{isExpanded ? 'Chiudi' : 'Gestisci'}</span>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </span>
        </button>
      )}

      {showContent && (
        <div
          id="discounts-content"
          className={
            hideToggleHeader
              ? ''
              : 'border-t border-[#D0D3CE] p-4 sm:p-5'
          }
        >
          <p className="text-xs text-[#4A4E48] mb-4 leading-relaxed">
            Validi sui nuovi preventivi. I prezzi dei progetti già creati restano invariati.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {packages.map((pkg) => {
              const rawDraft = draftDiscounts[pkg.id] ?? String(pkg.discountPercent);
              const previewDiscount = clampDiscountPercent(rawDraft);
              const discountedPrice = calculateDiscountedPrice(pkg.basePrice, previewDiscount);
              const hasChanges = previewDiscount !== pkg.discountPercent;

              return (
                <div
                  key={pkg.id}
                  data-testid={`discount-card-${pkg.id}`}
                  className="bg-white border border-[#D0D3CE] rounded-[3px] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#111111]">
                        {pkg.name}
                      </h3>
                      {pkg.discountPercent > 0 && (
                        <span className="font-mono-tabular text-[11px] font-semibold text-[#5F745C]">
                          -{pkg.discountPercent}% attivo
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-baseline gap-2 font-mono-tabular text-sm">
                      <span
                        className={
                          previewDiscount > 0
                            ? 'line-through text-[#7B8079]'
                            : 'font-semibold text-[#111111]'
                        }
                      >
                        {formatEuro(pkg.basePrice)}
                      </span>
                      {previewDiscount > 0 && (
                        <>
                          <span aria-hidden="true" className="text-[#5B6059]">
                            &rarr;
                          </span>
                          <span className="font-semibold text-[#111111]">
                            {formatEuro(discountedPrice)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#ECEEEB] flex flex-wrap items-end gap-2">
                    <div className="w-24">
                      <label
                        htmlFor={`discount-input-${pkg.id}`}
                        className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5B6059] mb-1"
                      >
                        Sconto %
                      </label>
                      <input
                        id={`discount-input-${pkg.id}`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={90}
                        value={rawDraft}
                        onChange={(e) =>
                          setDraftDiscounts((prev) => ({
                            ...prev,
                            [pkg.id]: e.target.value,
                          }))
                        }
                        className="w-full min-h-[44px] px-2.5 bg-[#FAFBF9] border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] font-mono-tabular text-sm text-[#111111]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSave(pkg.id)}
                      className="flex-1 min-w-[84px] min-h-[44px] px-3 bg-[#111111] hover:bg-[#262626] text-white text-[11px] font-semibold uppercase tracking-[0.14em] rounded-[3px] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {savedNoticeId === pkg.id
                        ? 'Salvato'
                        : hasChanges
                        ? 'Salva'
                        : 'Salva'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemove(pkg.id)}
                      disabled={pkg.discountPercent === 0 && previewDiscount === 0}
                      className="min-h-[44px] px-3 bg-white border border-[#D0D3CE] hover:border-[#111111] disabled:opacity-45 disabled:hover:border-[#D0D3CE] text-[#111111] text-[11px] font-semibold uppercase tracking-[0.14em] rounded-[3px] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Rimuovi
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
