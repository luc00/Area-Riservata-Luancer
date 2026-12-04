import type {
  AgencyContract,
  AgencyPackage,
  AgencyProject,
  ClientRecord,
  ClientRequest,
  PackageId,
  RequestStatus,
} from '../types/agency';

export const DEFAULT_PACKAGES: AgencyPackage[] = [
  {
    id: 'landing_campagna',
    name: 'LANDING CAMPAGNA',
    basePrice: 290,
    discountPercent: 0,
    deliveryDays: '5 giorni',
    summary: 'Pagina ad alta conversione per campagne ADS e lanci prodotto.',
  },
  {
    id: 'sito_professionista',
    name: 'SITO PROFESSIONISTA',
    basePrice: 490,
    discountPercent: 0,
    deliveryDays: '7 giorni',
    summary: 'Vetrina editoriale per liberi professionisti, studi e consulenti.',
  },
  {
    id: 'sito_aziendale',
    name: 'SITO AZIENDALE',
    basePrice: 790,
    discountPercent: 0,
    deliveryDays: '12 giorni',
    summary: 'Struttura multipagina su misura per PMI, brand e attività locali.',
  },
  {
    id: 'sito_prenotazioni',
    name: 'SITO PRENOTAZIONI',
    basePrice: 990,
    discountPercent: 0,
    deliveryDays: '14 giorni',
    summary: 'Sito completo con calendario booking, fasce orarie e conferme.',
  },
  {
    id: 'ecommerce_start',
    name: 'E-COMMERCE START',
    basePrice: 1290,
    discountPercent: 0,
    deliveryDays: '18 giorni',
    summary: 'Store online pronto alla vendita con pagamenti e gestione ordini.',
  },
  {
    id: 'ecommerce_growth',
    name: 'E-COMMERCE GROWTH',
    basePrice: 1990,
    discountPercent: 0,
    deliveryDays: '25 giorni',
    summary: 'Catalogo avanzato, automazioni marketing, spedizioni e analytics.',
  },
];

export function clampDiscountPercent(raw: number | string): number {
  const parsed = typeof raw === 'number' ? raw : Number(String(raw).replace(',', '.'));
  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
    return 0;
  }
  return Math.max(0, Math.min(90, Math.round(parsed)));
}

export function calculateDiscountedPrice(basePrice: number, discountPercent: number): number {
  const safeDiscount = clampDiscountPercent(discountPercent);
  const discounted = basePrice * (1 - safeDiscount / 100);
  return Math.round(discounted * 100) / 100;
}

/**
 * Deterministic Italian currency formatter (e.g. 1.290,00 €)
 * Avoids environment-dependent Intl variations across Node/browsers.
 */
export function formatEuro(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const fixed = safeAmount.toFixed(2);
  const [intPart, decPart] = fixed.split('.');
  const withThousands = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${withThousands},${decPart} €`;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digitsOnly = phone.replace(/[^\d+]/g, '');
  let normalized = digitsOnly.replace(/^\+/, '');
  if (normalized.startsWith('00')) {
    normalized = normalized.slice(2);
  }
  if (normalized.length === 10 && normalized.startsWith('3')) {
    normalized = `39${normalized}`;
  }
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${normalized}?text=${encoded}`;
}

export function formatRequestTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} · ${hours}:${minutes}`;
}

export function countActionableRequests(requests: ClientRequest[]): number {
  return requests.filter(
    (req) => req.status === 'nuova' || req.status === 'in_valutazione'
  ).length;
}

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  nuova: 'Nuova',
  in_valutazione: 'In valutazione',
  preventivo_inviato: 'Preventivo inviato',
  accettata: 'Accettata',
  archiviata: 'Archiviata',
};

export function getPackageById(packages: AgencyPackage[], packageId: PackageId): AgencyPackage {
  return (
    packages.find((pkg) => pkg.id === packageId) ??
    DEFAULT_PACKAGES.find((pkg) => pkg.id === packageId) ??
    DEFAULT_PACKAGES[0]
  );
}

export interface RequestConversionResult {
  project: AgencyProject;
  client: ClientRecord;
  isNewClient: boolean;
  contract: AgencyContract;
}

export function convertRequestToProjectPayload(
  request: ClientRequest,
  existingClients: ClientRecord[],
  nowIso: string = new Date().toISOString()
): RequestConversionResult {
  const matchedClient = existingClients.find(
    (c) =>
      c.email.toLowerCase() === request.email.toLowerCase() ||
      c.name.toLowerCase() === request.clientName.toLowerCase()
  );

  const clientId = matchedClient ? matchedClient.id : `cli_${Date.now()}`;
  const client: ClientRecord = matchedClient ?? {
    id: clientId,
    name: request.clientName,
    companyName: request.companyName,
    email: request.email,
    phone: request.phone,
    whatsappPhone: request.phone,
    notes: request.notes,
    createdAt: nowIso,
  };

  const projectId = `prj_${Date.now()}`;
  const delivery = new Date(nowIso);
  delivery.setDate(delivery.getDate() + 14);
  const deliveryDate = delivery.toISOString().slice(0, 10);

  const title = request.companyName
    ? `${request.companyName} — ${request.packageName}`
    : `${request.clientName} — ${request.packageName}`;

  const project: AgencyProject = {
    id: projectId,
    title,
    clientId,
    clientName: request.clientName,
    packageId: request.packageId,
    packageName: request.packageName,
    lockedPrice: request.appliedPrice,
    progress: 15,
    status: 'in_corso',
    deliveryDate,
    requestId: request.id,
  };

  const contract: AgencyContract = {
    id: `ctr_${Date.now()}`,
    projectId,
    projectTitle: title,
    clientName: request.clientName,
    packageName: request.packageName,
    amount: request.appliedPrice,
    status: 'da_inviare',
    updatedAt: nowIso,
  };

  return {
    project,
    client,
    isNewClient: !matchedClient,
    contract,
  };
}
