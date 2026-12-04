import React from 'react';
import { formatEuro, formatRequestTimestamp } from '../lib/pricing';
import { LUANCER_SITE_ORIGIN } from '../lib/supabaseClient';
import type { AgencyContract, ContractStatus } from '../types/agency';

interface ContractsViewProps {
  contracts: AgencyContract[];
  onUpdateContractStatus: (contractId: string, status: ContractStatus) => void;
}

const CONTRACT_OPTIONS: { value: ContractStatus; label: string }[] = [
  { value: 'da_inviare', label: 'Da inviare' },
  { value: 'inviato', label: 'Inviato' },
  { value: 'firmato', label: 'Firmato' },
];

export const ContractsView: React.FC<ContractsViewProps> = ({
  contracts,
  onUpdateContractStatus,
}) => {
  const signedTotal = contracts
    .filter((c) => c.status === 'firmato')
    .reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold uppercase tracking-[0.14em] text-[#111111]">
            CONTRATTI
          </h1>
          <p className="text-sm text-[#4A4E48] mt-1">
            Stato contratti collegati ai progetti attivi dell&apos;agenzia.
          </p>
        </div>
        <div className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[3px] px-3.5 py-2 text-xs">
          <span className="text-[#5B6059]">Valore firmati: </span>
          <span className="font-mono-tabular font-semibold text-[#111111]">
            {formatEuro(signedTotal)}
          </span>
        </div>
      </div>

      {contracts.length === 0 ? (
        <div className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-8 text-center">
          <p className="text-sm text-[#111111] font-medium">Nessun contratto registrato.</p>
        </div>
      ) : (
        <div className="space-y-3" data-testid="contracts-list">
          {contracts.map((contract) => (
            <article
              key={contract.id}
              className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[#111111]">
                  {contract.projectTitle}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#5B6059]">
                  <span>{contract.clientName}</span>
                  <span aria-hidden="true">&middot;</span>
                  <span className="uppercase tracking-[0.08em] font-medium text-[#3A3D39]">
                    {contract.packageName}
                  </span>
                  <span aria-hidden="true">&middot;</span>
                  <span className="font-mono-tabular font-semibold text-[#111111]">
                    {formatEuro(contract.amount)}
                  </span>
                </div>
                {contract.signature && (
                  <p className="mt-1 text-xs text-[#5F745C] font-medium">
                    Firmato digitalmente da {contract.signature}
                  </p>
                )}
                {!contract.signature && contract.privatePath && (
                  <p className="mt-1 text-[11px] text-[#5B6059] truncate font-mono-tabular">
                    Link firma: {LUANCER_SITE_ORIGIN}
                    {contract.privatePath}
                  </p>
                )}
                <p className="mt-1 text-[11px] text-[#7B8079] font-mono-tabular">
                  Aggiornato: {formatRequestTimestamp(contract.updatedAt)}
                </p>
              </div>

              <div
                role="group"
                aria-label={`Stato contratto ${contract.projectTitle}`}
                className="grid grid-cols-3 gap-1.5 bg-[#E6E8E5] p-1 rounded-[3px] shrink-0"
              >
                {CONTRACT_OPTIONS.map((opt) => {
                  const active = contract.status === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onUpdateContractStatus(contract.id, opt.value)}
                      className={`min-h-[40px] px-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] rounded-[2px] transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? opt.value === 'firmato'
                            ? 'bg-[#5F745C] text-white'
                            : 'bg-[#111111] text-white'
                          : 'text-[#4A4E48] hover:text-[#111111]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
