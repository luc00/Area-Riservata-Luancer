import React, { useState } from 'react';
import { ArrowRight, Check, Copy, ExternalLink, Mail, Send } from 'lucide-react';
import { AGENCY_DIRECT_CHANNELS } from '../data/desktopFolders';
import type { ClientRequest } from '../types/agency';

interface GmailFolderContentProps {
  requests: ClientRequest[];
}

export const GmailFolderContent: React.FC<GmailFolderContentProps> = ({ requests }) => {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(AGENCY_DIRECT_CHANNELS.gmailEmail);
    } catch {
      // ignore clipboard restriction
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1800);
  };

  const recentContacts = requests.slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Banner matching luancerco.it card style */}
      <a
        href={AGENCY_DIRECT_CHANNELS.gmailInboxUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="gmail-direct-banner"
        className="w-full bg-white border border-[#D0D3CE] hover:border-[#111111] rounded-[4px] px-5 py-4 flex items-center justify-between gap-3 transition-colors group"
      >
        <div className="flex items-center gap-3 min-w-0">
          <Mail className="w-4 h-4 text-[#5F745C] shrink-0" aria-hidden="true" />
          <span className="text-xs sm:text-sm font-medium uppercase tracking-[0.18em] text-[#111111] truncate">
            {AGENCY_DIRECT_CHANNELS.gmailLabel}
          </span>
        </div>
        <ArrowRight
          className="w-4 h-4 text-[#5F745C] group-hover:translate-x-0.5 transition-transform shrink-0"
          aria-hidden="true"
        />
      </a>

      {/* Primary quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <a
          href={AGENCY_DIRECT_CHANNELS.gmailInboxUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-4 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center justify-center gap-2 transition-colors"
        >
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
          <span>Apri Gmail</span>
        </a>

        <a
          href={`mailto:${AGENCY_DIRECT_CHANNELS.gmailEmail}`}
          className="min-h-[44px] px-4 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[#111111] text-xs font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center justify-center gap-2 transition-colors"
        >
          <Mail className="w-4 h-4 text-[#5F745C]" aria-hidden="true" />
          <span>Scrivi Email</span>
        </a>

        <button
          type="button"
          onClick={() => void handleCopy()}
          className="min-h-[44px] px-4 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[#111111] text-xs font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {copiedEmail ? (
            <>
              <Check className="w-4 h-4 text-[#5F745C]" aria-hidden="true" />
              <span>Indirizzo copiato</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" aria-hidden="true" />
              <span>Copia Gmail</span>
            </>
          )}
        </button>
      </div>

      {/* Quick reply shortcuts to recent request senders */}
      <section className="bg-white border border-[#D0D3CE] rounded-[4px] p-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#111111]">
          RISPONDI VIA GMAIL AI CLIENTI RECENTI
        </h3>

        {recentContacts.length === 0 ? (
          <p className="text-xs text-[#5B6059]">
            Nessun contatto recente in archivio. Appena arrivano richieste da luancerco.it compariranno qui per scrivere subito via Gmail.
          </p>
        ) : (
          <div className="divide-y divide-[#ECEEEB]">
            {recentContacts.map((req) => (
              <div
                key={req.id}
                className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#111111] truncate">
                    {req.clientName}
                  </div>
                  <div className="text-[11px] font-mono-tabular text-[#5B6059] truncate">
                    {req.email}
                  </div>
                </div>
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                    req.email
                  )}&su=${encodeURIComponent(`LUANCER & CO. — ${req.packageName}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3 bg-[#FAFBF9] border border-[#D0D3CE] hover:border-[#111111] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111] rounded-[3px] inline-flex items-center justify-center gap-1.5 shrink-0"
                >
                  <span>Scrivi su Gmail</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#5F745C]" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export const TelegramFolderContent: React.FC = () => {
  const [copiedField, setCopiedField] = useState<'handle' | 'link' | null>(null);

  const handleCopy = async (value: string, field: 'handle' | 'link') => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // ignore clipboard restriction
    }
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Banner matching luancerco.it Telegram strip */}
      <a
        href={AGENCY_DIRECT_CHANNELS.telegramUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="telegram-direct-banner"
        className="w-full bg-white border border-[#D0D3CE] hover:border-[#111111] rounded-[4px] px-5 py-4 flex flex-wrap items-center justify-between gap-3 transition-colors group"
      >
        <div className="flex items-center gap-3">
          <Send className="w-4 h-4 text-[#5F745C] shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#111111]">
            SCRIVICI SU TELEGRAM
          </span>
        </div>
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#5F745C] group-hover:text-[#111111] transition-colors">
          {AGENCY_DIRECT_CHANNELS.telegramDisplayHandle}
        </span>
      </a>

      {/* Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <a
          href={AGENCY_DIRECT_CHANNELS.telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-4 bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center justify-center gap-2 transition-colors"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span>Apri Telegram</span>
        </a>

        <button
          type="button"
          onClick={() => void handleCopy(AGENCY_DIRECT_CHANNELS.telegramHandle, 'handle')}
          className="min-h-[44px] px-4 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[#111111] text-xs font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {copiedField === 'handle' ? (
            <>
              <Check className="w-4 h-4 text-[#5F745C]" aria-hidden="true" />
              <span>Username copiato</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" aria-hidden="true" />
              <span>Copia @username</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => void handleCopy(AGENCY_DIRECT_CHANNELS.telegramUrl, 'link')}
          className="min-h-[44px] px-4 bg-white border border-[#D0D3CE] hover:border-[#111111] text-[#111111] text-xs font-semibold uppercase tracking-[0.12em] rounded-[3px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {copiedField === 'link' ? (
            <>
              <Check className="w-4 h-4 text-[#5F745C]" aria-hidden="true" />
              <span>Link copiato</span>
            </>
          ) : (
            <>
              <ExternalLink className="w-4 h-4 text-[#5F745C]" aria-hidden="true" />
              <span>Copia link t.me</span>
            </>
          )}
        </button>
      </div>

      {/* Info box */}
      <section className="bg-white border border-[#D0D3CE] rounded-[4px] p-4 space-y-1.5">
        <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5B6059]">
          COLLEGAMENTO DIRETTO PROFILO
        </div>
        <div className="font-mono-tabular text-xs text-[#111111] break-all">
          {AGENCY_DIRECT_CHANNELS.telegramUrl}
        </div>
        <p className="text-xs text-[#4A4E48] leading-relaxed pt-1">
          Puoi condividere questo link diretto con i clienti su preventivi, contratti e aggiornamenti rapidi da smartphone.
        </p>
      </section>
    </div>
  );
};
