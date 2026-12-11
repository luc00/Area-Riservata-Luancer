import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  FolderPlus,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import type {
  AgencyPackage,
  ClientRequest,
  PackageId,
  RequestStatus,
} from '../types/agency';
import {
  REQUEST_STATUS_LABELS,
  buildWhatsAppUrl,
  formatEuro,
  formatRequestTimestamp,
} from '../lib/pricing';
import { DiscountsPanel } from './DiscountsPanel';
import { NewRequestModal } from './NewRequestModal';

interface RequestsViewProps {
  requests: ClientRequest[];
  packages: AgencyPackage[];
  isSyncing?: boolean;
  syncError?: string | null;
  onSyncNow?: () => void;
  onSaveDiscount: (packageId: PackageId, discountPercent: number) => void;
  onUpdateStatus: (requestId: string, status: RequestStatus) => void;
  onSaveDeliveryLink: (requestId: string, deliveryLink: string) => void;
  onAddRequest: (request: ClientRequest) => void;
  onConvertToProject: (request: ClientRequest) => void;
  onGenerateAiReply: (request: ClientRequest) => void;
}

const STATUS_STYLE_MAP: Record<RequestStatus, string> = {
  nuova: 'bg-[#111111] text-white border-[#111111]',
  in_valutazione: 'bg-[#F5EEDB] text-[#6E5211] border-[#D7C38A]',
  preventivo_inviato: 'bg-[#E3ECE3] text-[#2F4A2D] border-[#AEC4AE]',
  accettata: 'bg-[#5F745C] text-white border-[#5F745C]',
  archiviata: 'bg-[#ECEEEB] text-[#5B6059] border-[#D0D3CE]',
};

const FILTER_OPTIONS: { value: 'tutte' | RequestStatus; label: string }[] = [
  { value: 'tutte', label: 'Tutte' },
  { value: 'nuova', label: 'Nuove' },
  { value: 'in_valutazione', label: 'In valutazione' },
  { value: 'preventivo_inviato', label: 'Preventivo inviato' },
  { value: 'accettata', label: 'Accettate' },
  { value: 'archiviata', label: 'Archiviate' },
];

export const RequestsView: React.FC<RequestsViewProps> = ({
  requests,
  packages,
  isSyncing = false,
  syncError = null,
  onSyncNow,
  onSaveDiscount,
  onUpdateStatus,
  onSaveDeliveryLink,
  onAddRequest,
  onConvertToProject,
  onGenerateAiReply,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'tutte' | RequestStatus>('tutte');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deliveryDrafts, setDeliveryDrafts] = useState<Record<string, string>>({});
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      if (statusFilter !== 'tutte' && req.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        req.clientName.toLowerCase().includes(q) ||
        (req.companyName ?? '').toLowerCase().includes(q) ||
        req.packageName.toLowerCase().includes(q) ||
        req.email.toLowerCase().includes(q)
      );
    });
  }, [requests, searchQuery, statusFilter]);

  const handleCopyEmail = async (req: ClientRequest) => {
    try {
      await navigator.clipboard.writeText(req.email);
    } catch {
      // ignore clipboard restriction
    }
    setCopiedId(req.id);
    window.setTimeout(() => {
      setCopiedId((curr) => (curr === req.id ? null : curr));
    }, 1800);
  };

  const countLabel =
    requests.length === 1 ? '1 richiesta in archivio.' : `${requests.length} richieste in archivio.`;

  return (
    <div className="space-y-5">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold uppercase tracking-[0.14em] text-[#111111]">
            RICHIESTE RICEVUTE
          </h1>
          <p className="text-sm text-[#4A4E48] mt-1">
            {countLabel} Aggiorna lo stato di ognuna per tenere traccia del lavoro.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsNewModalOpen(true)}
          className="min-h-[44px] px-4 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold uppercase tracking-[0.14em] rounded-[3px] flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Nuova Richiesta</span>
        </button>
      </div>

      {/* Collapsible % Discounts Section */}
      <DiscountsPanel packages={packages} onSaveDiscount={onSaveDiscount} />

      {/* Search & Status Filter Strip */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#666B64] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="requests-search" className="sr-only">
            Cerca richieste per cliente o pacchetto
          </label>
          <input
            id="requests-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cerca per cliente, azienda o pacchetto..."
            className="w-full min-h-[44px] pl-10 pr-3 bg-[#FAFBF9] border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm text-[#111111] placeholder:text-[#7B8079]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = statusFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`min-h-[38px] px-3 text-[11px] font-semibold uppercase tracking-[0.12em] rounded-[3px] border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-[#FAFBF9] text-[#4A4E48] border-[#D0D3CE] hover:border-[#111111]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sync Error Banner */}
      {syncError && (
        <div
          role="alert"
          className="bg-[#FBEAEA] border border-[#DFB5B5] rounded-[4px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p className="text-xs text-[#7D1D1D] font-medium">
            Errore sincronizzazione con luancerco.it: {syncError}
          </p>
          {onSyncNow && (
            <button
              type="button"
              onClick={onSyncNow}
              className="min-h-[40px] px-3.5 bg-white border border-[#DFB5B5] hover:border-[#7D1D1D] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7D1D1D] rounded-[3px] shrink-0 cursor-pointer"
            >
              Riprova
            </button>
          )}
        </div>
      )}

      {/* Request Cards List */}
      {isSyncing && requests.length === 0 ? (
        <div className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-8 text-center">
          <p className="text-sm font-medium text-[#111111]">
            Caricamento richieste reali da luancerco.it...
          </p>
          <p className="text-xs text-[#5B6059] mt-1">
            Connessione al database di luancerco.it in corso.
          </p>
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-8 text-center">
          <p className="text-sm font-medium text-[#111111]">
            Nessuna richiesta reale presente su luancerco.it al momento.
          </p>
          <p className="text-xs text-[#5B6059] mt-1">
            Appena un cliente compila il modulo su luancerco.it comparirà qui in tempo reale.
          </p>
          {onSyncNow && (
            <button
              type="button"
              onClick={onSyncNow}
              className="mt-4 min-h-[44px] px-4 bg-white border border-[#D0D3CE] hover:border-[#111111] text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] rounded-[3px] cursor-pointer"
            >
              Aggiorna ora
            </button>
          )}
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-8 text-center">
          <p className="text-sm font-medium text-[#111111]">
            Nessuna richiesta corrisponde ai filtri attuali.
          </p>
          <p className="text-xs text-[#5B6059] mt-1">
            Modifica la ricerca oppure mostra tutte le richieste reali ricevute da luancerco.it.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('tutte');
            }}
            className="mt-4 min-h-[44px] px-4 bg-white border border-[#D0D3CE] hover:border-[#111111] text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] rounded-[3px] cursor-pointer"
          >
            Mostra tutte le richieste
          </button>
        </div>
      ) : (
        <div className="space-y-3.5" data-testid="requests-list">
          {filteredRequests.map((req) => {
            const whatsappGreeting = `Ciao ${req.clientName}, grazie per la richiesta su luancerco.it per il pacchetto ${req.packageName} (${formatEuro(req.appliedPrice)}). Quando sei disponibile per una breve call di 15 minuti?`;
            const isConverted = Boolean(req.convertedProjectId);
            const currentDeliveryDraft =
              deliveryDrafts[req.id] !== undefined
                ? deliveryDrafts[req.id]
                : req.deliveryLink ?? '';

            return (
              <article
                key={req.id}
                data-testid={`request-card-${req.id}`}
                className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-4 sm:p-5 space-y-3.5"
              >
                {/* Top row: Client + Status selector */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[#111111] leading-snug">
                      {req.clientName}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5B6059]">
                      {req.companyName && (
                        <>
                          <span className="font-medium text-[#3A3D39]">{req.companyName}</span>
                          <span aria-hidden="true">&middot;</span>
                        </>
                      )}
                      <span>
                        {req.source === 'whatsapp'
                          ? 'WhatsApp'
                          : req.source === 'referral'
                          ? 'Referral'
                          : req.sourcePage
                          ? `luancerco.it (${req.sourcePage})`
                          : 'luancerco.it'}
                      </span>
                      <span aria-hidden="true">&middot;</span>
                      <span className="font-mono-tabular">{formatRequestTimestamp(req.createdAt)}</span>
                    </div>
                    {req.desiredDate && (
                      <p className="mt-1 text-xs text-[#5F745C] font-medium">
                        Consegna desiderata entro il {req.desiredDate}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    <label htmlFor={`status-${req.id}`} className="sr-only">
                      Stato richiesta per {req.clientName}
                    </label>
                    <select
                      id={`status-${req.id}`}
                      value={req.status}
                      onChange={(e) => onUpdateStatus(req.id, e.target.value as RequestStatus)}
                      className={`min-h-[40px] px-3 text-[11px] font-semibold uppercase tracking-[0.12em] border rounded-[3px] cursor-pointer focus:outline-none ${
                        STATUS_STYLE_MAP[req.status]
                      }`}
                    >
                      {(Object.keys(REQUEST_STATUS_LABELS) as RequestStatus[]).map((statusKey) => (
                        <option
                          key={statusKey}
                          value={statusKey}
                          className="bg-white text-[#111111]"
                        >
                          {REQUEST_STATUS_LABELS[statusKey]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Package & Price Bar */}
                <div className="bg-white border border-[#D0D3CE] rounded-[3px] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5B6059]">
                      Pacchetto richiesto
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#111111]">
                      {req.packageName}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5B6059]">
                      Prezzo applicato
                    </span>
                    <span className="font-mono-tabular text-sm font-semibold text-[#111111]">
                      {formatEuro(req.appliedPrice)}
                      {req.discountPercentAtRequest > 0 && (
                        <span className="ml-1.5 text-xs text-[#5F745C]">
                          (-{req.discountPercentAtRequest}%)
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Notes */}
                {req.notes && (
                  <p className="text-sm text-[#3A3D39] leading-relaxed whitespace-pre-line">
                    {req.notes}
                  </p>
                )}

                {/* Delivery Link Synced with luancerco.it */}
                <div className="bg-white border border-[#D0D3CE] rounded-[3px] p-3 space-y-2">
                  <label
                    htmlFor={`delivery-link-${req.id}`}
                    className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5B6059]"
                  >
                    Consegna lavoro finito
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      id={`delivery-link-${req.id}`}
                      type="url"
                      value={currentDeliveryDraft}
                      onChange={(e) =>
                        setDeliveryDrafts((prev) => ({
                          ...prev,
                          [req.id]: e.target.value,
                        }))
                      }
                      placeholder="https://link-al-sito-finito.it"
                      className="flex-1 min-h-[42px] px-3 bg-[#FAFBF9] border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-xs"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSaveDeliveryLink(req.id, currentDeliveryDraft.trim())}
                        className="min-h-[42px] px-3.5 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111] rounded-[3px] cursor-pointer whitespace-nowrap"
                      >
                        Salva link
                      </button>
                      {req.deliveryLink && (
                        <a
                          href={req.deliveryLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[42px] px-3 bg-[#111111] text-white text-[11px] font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>Apri</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Actions Grid */}
                <div className="pt-2 border-t border-[#E0E2DD] grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                  {req.phone ? (
                    <a
                      href={`tel:${req.phone.replace(/\s+/g, '')}`}
                      className="min-h-[44px] px-3 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[#111111] text-[11px] font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Chiama</span>
                    </a>
                  ) : (
                    <a
                      href={`mailto:${req.email}`}
                      className="min-h-[44px] px-3 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[#111111] text-[11px] font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <span>Scrivi Email</span>
                    </a>
                  )}

                  {req.phone && (
                    <a
                      href={buildWhatsAppUrl(req.phone, whatsappGreeting)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-3 bg-white border border-[#D0D3CE] hover:border-[#5F745C] text-[#111111] text-[11px] font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#5F745C]" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => handleCopyEmail(req)}
                    className="min-h-[44px] px-3 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[#111111] text-[11px] font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copiedId === req.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#5F745C]" aria-hidden="true" />
                        <span>Email copiata</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copia email</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onGenerateAiReply(req)}
                    className="min-h-[44px] px-3 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[#111111] text-[11px] font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#5F745C]" aria-hidden="true" />
                    <span>Risposta AI</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onConvertToProject(req)}
                    disabled={isConverted}
                    className={`col-span-2 sm:col-span-1 sm:ml-auto min-h-[44px] px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                      isConverted
                        ? 'bg-[#E3ECE3] text-[#2F4A2D] border border-[#AEC4AE] cursor-default'
                        : 'bg-[#111111] hover:bg-[#262626] text-white cursor-pointer'
                    }`}
                  >
                    <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isConverted ? 'Progetto attivo' : 'Converti in Progetto'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <NewRequestModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        packages={packages}
        onCreateRequest={onAddRequest}
      />
    </div>
  );
};
