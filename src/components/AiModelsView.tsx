import React, { useEffect, useState } from 'react';
import { Check, Copy, MessageCircle, Sparkles } from 'lucide-react';
import type { AgencyPackage, ClientRequest } from '../types/agency';
import {
  buildWhatsAppUrl,
  calculateDiscountedPrice,
  formatEuro,
} from '../lib/pricing';
import { supabase } from '../lib/supabaseClient';

export type AiTemplateType = 'whatsapp_followup' | 'bozza_preventivo' | 'riepilogo_brief';

interface AiModelsViewProps {
  requests: ClientRequest[];
  packages: AgencyPackage[];
  preselectedRequestId: string | null;
}

const TEMPLATE_OPTIONS: { id: AiTemplateType; label: string; desc: string }[] = [
  {
    id: 'whatsapp_followup',
    label: 'WhatsApp Follow-up',
    desc: 'Messaggio rapido per ringraziare e proporre call conoscitiva.',
  },
  {
    id: 'bozza_preventivo',
    label: 'Bozza Preventivo',
    desc: 'Proposta commerciale sintetica con deliverable e investimento.',
  },
  {
    id: 'riepilogo_brief',
    label: 'Riepilogo Brief',
    desc: 'Scheda interna con obiettivi, deliverable e 3 domande chiave.',
  },
];

export const AiModelsView: React.FC<AiModelsViewProps> = ({
  requests,
  packages,
  preselectedRequestId,
}) => {
  const [selectedRequestId, setSelectedRequestId] = useState<string>(
    preselectedRequestId ?? requests[0]?.id ?? 'custom'
  );
  const [templateType, setTemplateType] = useState<AiTemplateType>('whatsapp_followup');
  const [tone, setTone] = useState<'cordiale' | 'formale' | 'diretto'>('cordiale');

  const [clientName, setClientName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [packageId, setPackageId] = useState(packages[2]?.id ?? packages[0].id);
  const [notes, setNotes] = useState('');

  const [generatedText, setGeneratedText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (preselectedRequestId) {
      setSelectedRequestId(preselectedRequestId);
    }
  }, [preselectedRequestId]);

  useEffect(() => {
    if (selectedRequestId === 'custom') return;
    const req = requests.find((r) => r.id === selectedRequestId);
    if (req) {
      setClientName(req.clientName);
      setCompanyName(req.companyName ?? '');
      setPhone(req.phone);
      setPackageId(req.packageId);
      setNotes(req.notes);
    }
  }, [selectedRequestId, requests]);

  const activePackage = packages.find((p) => p.id === packageId) ?? packages[0];
  const matchedRequest = requests.find((r) => r.id === selectedRequestId);
  const effectivePrice = matchedRequest
    ? matchedRequest.appliedPrice
    : calculateDiscountedPrice(activePackage.basePrice, activePackage.discountPercent);
  const effectiveDiscount = matchedRequest
    ? matchedRequest.discountPercentAtRequest
    : activePackage.discountPercent;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) {
      setErrorMessage('Inserisci il nome del cliente prima di generare il testo.');
      return;
    }

    setErrorMessage('');
    setIsLoading(true);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;

      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          templateType,
          clientName: clientName.trim(),
          companyName: companyName.trim() || undefined,
          packageName: activePackage.name,
          priceFormatted: formatEuro(effectivePrice),
          discountPercent: effectiveDiscount,
          notes: notes.trim(),
          tone,
        }),
      });

      const data = (await response.json()) as { text?: string; error?: string };
      if (!response.ok || !data.text) {
        setErrorMessage(
          data.error ?? 'Impossibile completare la richiesta AI. Riprova tra poco.'
        );
      } else {
        setGeneratedText(data.text);
      }
    } catch {
      setErrorMessage('Errore di rete durante la comunicazione con il server AI.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyResult = async () => {
    if (!generatedText) return;
    try {
      await navigator.clipboard.writeText(generatedText);
    } catch {
      // ignore clipboard restriction
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold uppercase tracking-[0.14em] text-[#111111]">
          MODELLI AI
        </h1>
        <p className="text-sm text-[#4A4E48] mt-1">
          Assistente rapido da telefono per messaggi WhatsApp, preventivi e riepiloghi brief.
        </p>
      </div>

      <form
        onSubmit={handleGenerate}
        className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-4 sm:p-5 space-y-4"
      >
        {/* Source request selector */}
        <div>
          <label
            htmlFor="ai-request-source"
            className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1.5"
          >
            Collega a una richiesta ricevuta
          </label>
          <select
            id="ai-request-source"
            value={selectedRequestId}
            onChange={(e) => {
              const val = e.target.value;
              setSelectedRequestId(val);
              if (val === 'custom') {
                setClientName('');
                setCompanyName('');
                setPhone('');
                setNotes('');
              }
            }}
            className="w-full min-h-[44px] px-3 pr-8 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm truncate"
          >
            {requests.map((r) => (
              <option key={r.id} value={r.id}>
                {r.clientName} · {r.packageName} ({formatEuro(r.appliedPrice)})
              </option>
            ))}
            <option value="custom">Compilazione manuale nuovo contatto</option>
          </select>
        </div>

        {/* Template selector */}
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1.5">
            Modello da generare
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {TEMPLATE_OPTIONS.map((tpl) => {
              const active = templateType === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setTemplateType(tpl.id)}
                  className={`min-h-[56px] p-3 text-left border rounded-[3px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#111111] border-[#D0D3CE] hover:border-[#111111]'
                  }`}
                >
                  <div className="text-xs font-semibold uppercase tracking-[0.12em]">
                    {tpl.label}
                  </div>
                  <div
                    className={`text-[11px] mt-0.5 leading-snug ${
                      active ? 'text-neutral-300' : 'text-[#5B6059]'
                    }`}
                  >
                    {tpl.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Client & Package summary inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="ai-client-name"
              className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
            >
              Cliente *
            </label>
            <input
              id="ai-client-name"
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Nome e cognome"
              className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="ai-tone"
              className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
            >
              Tono di voce
            </label>
            <select
              id="ai-tone"
              value={tone}
              onChange={(e) =>
                setTone(e.target.value as 'cordiale' | 'formale' | 'diretto')
              }
              className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm"
            >
              <option value="cordiale">Cordiale (del Tu)</option>
              <option value="formale">Formale (del Lei)</option>
              <option value="diretto">Diretto &amp; Sintetico</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="ai-package"
              className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
            >
              Pacchetto ({formatEuro(effectivePrice)})
            </label>
            <select
              id="ai-package"
              value={packageId}
              onChange={(e) => setPackageId(e.target.value as AgencyPackage['id'])}
              className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm"
            >
              {packages.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ai-phone"
              className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
            >
              Telefono WhatsApp
            </label>
            <input
              id="ai-phone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+39 ..."
              className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm font-mono-tabular"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="ai-notes"
            className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
          >
            Note del Brief / Contesto
          </label>
          <textarea
            id="ai-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Esigenze specifiche, tempistiche o domande ricevute..."
            className="w-full p-3 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm"
          />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="p-3 bg-[#FBEAEA] border border-[#DFB5B5] rounded-[3px] text-xs text-[#7D1D1D]"
          >
            {errorMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full min-h-[48px] px-5 bg-[#111111] hover:bg-[#262626] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.16em] rounded-[3px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#8BA188]" aria-hidden="true" />
          <span>{isLoading ? 'Generazione in corso...' : 'Genera con AI'}</span>
        </button>
      </form>

      {/* Output Area */}
      {generatedText && (
        <section
          aria-label="Testo generato da AI"
          className="bg-[#FAFBF9] border border-[#D0D3CE] rounded-[4px] p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#111111]">
              BOZZA PRONTA ALL&apos;INVIO
            </h2>
            <span className="text-[11px] text-[#5B6059]">Modificabile prima dell&apos;invio</span>
          </div>

          <textarea
            aria-label="Testo generato modificabile"
            rows={7}
            value={generatedText}
            onChange={(e) => setGeneratedText(e.target.value)}
            className="w-full p-3.5 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm leading-relaxed text-[#111111]"
          />

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={handleCopyResult}
              className="flex-1 min-h-[44px] px-4 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[#111111] text-xs font-semibold uppercase tracking-[0.14em] rounded-[3px] flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#5F745C]" aria-hidden="true" />
                  <span>Testo copiato</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copia testo</span>
                </>
              )}
            </button>

            {phone.trim() && (
              <a
                href={buildWhatsAppUrl(phone, generatedText)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] px-4 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold uppercase tracking-[0.14em] rounded-[3px] flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#8BA188]" aria-hidden="true" />
                <span>Apri in WhatsApp</span>
              </a>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
