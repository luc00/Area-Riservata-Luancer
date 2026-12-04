import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { AgencyPackage, ClientRequest, PackageId } from '../types/agency';
import { calculateDiscountedPrice, formatEuro } from '../lib/pricing';

interface NewRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  packages: AgencyPackage[];
  onCreateRequest: (req: ClientRequest) => void;
}

export const NewRequestModal: React.FC<NewRequestModalProps> = ({
  isOpen,
  onClose,
  packages,
  onCreateRequest,
}) => {
  const [clientName, setClientName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [packageId, setPackageId] = useState<PackageId>('sito_aziendale');
  const [source, setSource] = useState<'luancerco.it' | 'whatsapp' | 'referral'>('luancerco.it');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const selectedPackage = packages.find((p) => p.id === packageId) ?? packages[0];
  const calculatedPrice = calculateDiscountedPrice(
    selectedPackage.basePrice,
    selectedPackage.discountPercent
  );

  const handlePrefillDemo = () => {
    setClientName('Giulia Marchetti');
    setCompanyName('Marchetti Home Design');
    setEmail('giulia@marchettihome.it');
    setPhone('+39 345 9087612');
    setSource('luancerco.it');
    setNotes('Richiesta dal modulo luancerco.it per nuovo sito catalogo showroom a Torino.');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !email.trim() || !phone.trim()) {
      setError('Compila nome cliente, email e numero di telefono.');
      return;
    }

    const newReq: ClientRequest = {
      id: `req_${Date.now()}`,
      clientName: clientName.trim(),
      companyName: companyName.trim() || undefined,
      email: email.trim(),
      phone: phone.trim(),
      packageId: selectedPackage.id,
      packageName: selectedPackage.name,
      appliedPrice: calculatedPrice,
      discountPercentAtRequest: selectedPackage.discountPercent,
      status: 'nuova',
      source,
      notes: notes.trim() || 'Richiesta ricevuta dal sito luancerco.it.',
      createdAt: new Date().toISOString(),
    };

    onCreateRequest(newReq);
    setClientName('');
    setCompanyName('');
    setEmail('');
    setPhone('');
    setNotes('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-request-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-[#FAFBF9] border border-[#D0D3CE] rounded-t-[8px] sm:rounded-[4px] p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#D0D3CE] pb-3">
          <div>
            <h2
              id="new-request-title"
              className="text-xs font-semibold uppercase tracking-[0.16em] text-[#111111]"
            >
              NUOVA RICHIESTA DA LUANCERCO.IT
            </h2>
            <p className="text-xs text-[#5B6059] mt-0.5">
              Applica in automatico eventuali sconti attivi sul pacchetto.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#5B6059] hover:text-[#111111] cursor-pointer"
            aria-label="Chiudi finestra nuova richiesta"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={handlePrefillDemo}
            className="min-h-[36px] px-3 text-[11px] font-semibold uppercase tracking-[0.12em] border border-[#D0D3CE] bg-white hover:border-[#111111] text-[#3A3D39] rounded-[3px] cursor-pointer"
          >
            Compila esempio sito
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-3 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="req-client-name"
                className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
              >
                Nome Cliente *
              </label>
              <input
                id="req-client-name"
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Es. Giulia Marchetti"
                className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="req-company"
                className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
              >
                Azienda / Studio
              </label>
              <input
                id="req-company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Opzionale"
                className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="req-email"
                className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
              >
                Email *
              </label>
              <input
                id="req-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@azienda.it"
                className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="req-phone"
                className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
              >
                Telefono / WhatsApp *
              </label>
              <input
                id="req-phone"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+39 345 0000000"
                className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm font-mono-tabular"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="req-package"
                className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
              >
                Pacchetto Richiesto
              </label>
              <select
                id="req-package"
                value={packageId}
                onChange={(e) => setPackageId(e.target.value as PackageId)}
                className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm"
              >
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name} ({formatEuro(calculateDiscountedPrice(pkg.basePrice, pkg.discountPercent))})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="req-source"
                className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
              >
                Canale di Provenienza
              </label>
              <select
                id="req-source"
                value={source}
                onChange={(e) =>
                  setSource(e.target.value as 'luancerco.it' | 'whatsapp' | 'referral')
                }
                className="w-full min-h-[44px] px-3 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm"
              >
                <option value="luancerco.it">Sito luancerco.it</option>
                <option value="whatsapp">WhatsApp diretto</option>
                <option value="referral">Passaparola / Referral</option>
              </select>
            </div>
          </div>

          <div className="bg-white border border-[#D0D3CE] rounded-[3px] px-3.5 py-2.5 flex items-center justify-between">
            <span className="text-xs text-[#5B6059]">Prezzo applicato al preventivo</span>
            <span className="font-mono-tabular text-sm font-semibold text-[#111111]">
              {formatEuro(calculatedPrice)}
              {selectedPackage.discountPercent > 0 && (
                <span className="ml-2 text-xs text-[#5F745C]">
                  (-{selectedPackage.discountPercent}%)
                </span>
              )}
            </span>
          </div>

          <div>
            <label
              htmlFor="req-notes"
              className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4A4E48] mb-1"
            >
              Note &amp; Brief Cliente
            </label>
            <textarea
              id="req-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Dettagli ricevuti dal form o dalla prima chat..."
              className="w-full p-3 bg-white border border-[#D0D3CE] focus:border-[#111111] focus:outline-none rounded-[3px] text-sm"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#9E2A2B]">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[46px] bg-white border border-[#D0D3CE] text-[#111111] text-xs font-semibold uppercase tracking-[0.14em] rounded-[3px] cursor-pointer"
            >
              Annulla
            </button>
            <button
              type="submit"
              className="flex-[2] min-h-[46px] bg-[#111111] hover:bg-[#262626] text-white text-xs font-semibold uppercase tracking-[0.14em] rounded-[3px] cursor-pointer"
            >
              Salva Richiesta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
