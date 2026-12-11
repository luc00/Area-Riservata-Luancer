import React, { useMemo, useState } from 'react';
import { Check, Copy, MessageCircle, Phone, Search } from 'lucide-react';
import type { AgencyProject, ClientRecord, ClientRequest } from '../types/agency';
import { buildWhatsAppUrl, formatEuro } from '../lib/pricing';

interface ClientsViewProps {
  clients: ClientRecord[];
  requests: ClientRequest[];
  projects: AgencyProject[];
}

export const ClientsView: React.FC<ClientsViewProps> = ({
  clients,
  requests,
  projects,
}) => {
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredClients = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.companyName ?? '').toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [clients, query]);

  const handleCopy = async (client: ClientRecord) => {
    try {
      await navigator.clipboard.writeText(client.email);
    } catch {
      // ignore clipboard restriction
    }
    setCopiedId(client.id);
    window.setTimeout(() => setCopiedId((c) => (c === client.id ? null : c)), 1600);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold uppercase tracking-[0.14em] text-[#111111]">
          RUBRICA CLIENTI
        </h1>
        <p className="text-sm text-[#4A4E48] mt-1">
          {clients.length} clienti in rubrica con contatti diretti e storico richieste/progetti.
        </p>
      </div>

      <div className="relative">
        <Search
          className="w-4 h-4 text-[#666B64] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <label htmlFor="clients-search" className="sr-only">
          Cerca cliente per nome, azienda o email
        </label>
        <input
          id="clients-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cerca cliente, azienda o email..."
          className="w-full min-h-[44px] pl-10 pr-3 bg-[#FAFBF9] border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm"
        />
      </div>

      {filteredClients.length === 0 ? (
        <div className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-8 text-center">
          <p className="text-sm text-[#111111] font-medium">Nessun cliente trovato.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5" data-testid="clients-list">
          {filteredClients.map((client) => {
            const clientProjects = projects.filter(
              (p) =>
                p.clientId === client.id ||
                p.clientName.toLowerCase() === client.name.toLowerCase()
            );
            const clientRequests = requests.filter(
              (r) =>
                r.email.toLowerCase() === client.email.toLowerCase() ||
                r.clientName.toLowerCase() === client.name.toLowerCase()
            );

            return (
              <article
                key={client.id}
                className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-4 sm:p-5 flex flex-col justify-between gap-3.5"
              >
                <div>
                  <h2 className="text-base font-semibold text-[#111111]">{client.name}</h2>
                  <div className="mt-0.5 text-xs text-[#5B6059] flex flex-wrap items-center gap-x-2">
                    {client.companyName && (
                      <>
                        <span className="font-medium text-[#3A3D39]">{client.companyName}</span>
                        {client.phone && <span aria-hidden="true">&middot;</span>}
                      </>
                    )}
                    {client.phone && (
                      <span className="font-mono-tabular">{client.phone}</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#5B6059] truncate">{client.email}</p>
                  {client.notes && (
                    <p className="mt-2.5 text-xs text-[#3A3D39] leading-relaxed">{client.notes}</p>
                  )}
                </div>

                {/* History summary */}
                <div className="bg-white border border-[#D0D3CE] rounded-[3px] p-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[#5B6059]">
                    <span>Progetti attivi:</span>
                    <span className="font-mono-tabular font-semibold text-[#111111]">
                      {clientProjects.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#5B6059]">
                    <span>Richieste collegate:</span>
                    <span className="font-mono-tabular font-semibold text-[#111111]">
                      {clientRequests.length}
                    </span>
                  </div>
                  {clientProjects[0] && (
                    <div className="pt-1.5 border-t border-[#ECEEEB] flex items-center justify-between text-[#3A3D39]">
                      <span className="truncate pr-2">{clientProjects[0].title}</span>
                      <span className="font-mono-tabular font-semibold shrink-0">
                        {formatEuro(clientProjects[0].lockedPrice)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Quick Contact Actions */}
                <div className={client.phone ? 'grid grid-cols-3 gap-2' : 'grid grid-cols-2 gap-2'}>
                  {client.phone ? (
                    <>
                      <a
                        href={`tel:${client.phone.replace(/\s+/g, '')}`}
                        className="min-h-[44px] px-2 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[11px] font-semibold uppercase tracking-[0.1em] text-[#111111] rounded-[3px] flex items-center justify-center gap-1"
                      >
                        <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Chiama</span>
                      </a>

                      <a
                        href={buildWhatsAppUrl(
                          client.whatsappPhone,
                          `Ciao ${client.name}, ti scrivo da LUANCER & CO. per un aggiornamento.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] px-2 bg-white border border-[#D0D3CE] hover:border-[#5F745C] text-[11px] font-semibold uppercase tracking-[0.1em] text-[#111111] rounded-[3px] flex items-center justify-center gap-1"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#5F745C]" aria-hidden="true" />
                        <span>WhatsApp</span>
                      </a>
                    </>
                  ) : (
                    <a
                      href={`mailto:${client.email}`}
                      className="min-h-[44px] px-2 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[11px] font-semibold uppercase tracking-[0.1em] text-[#111111] rounded-[3px] flex items-center justify-center gap-1"
                    >
                      <span>Scrivi Email</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => handleCopy(client)}
                    className="min-h-[44px] px-2 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[11px] font-semibold uppercase tracking-[0.1em] text-[#111111] rounded-[3px] flex items-center justify-center gap-1 cursor-pointer"
                  >
                    {copiedId === client.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#5F745C]" aria-hidden="true" />
                        <span>Copiata</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Email</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
