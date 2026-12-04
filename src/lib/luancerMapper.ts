import {
  DEFAULT_PACKAGES,
  calculateDiscountedPrice,
  clampDiscountPercent,
} from './pricing';
import type {
  AgencyContract,
  AgencyPackage,
  AgencyProject,
  ClientRecord,
  ClientRequest,
  PackageId,
  ProjectStatus,
  RequestStatus,
} from '../types/agency';

/**
 * Exact canonical package_name values stored in luancerco.it Supabase `package_discounts`
 * and `incarichi` tables.
 */
export const SITE_PACKAGE_NAMES: Record<PackageId, string> = {
  landing_campagna: 'Landing Campagna',
  sito_professionista: 'Sito Professionista',
  sito_aziendale: 'Sito Aziendale',
  sito_prenotazioni: 'Sito Prenotazioni',
  ecommerce_start: 'E-commerce Start',
  ecommerce_growth: 'E-commerce Growth',
};

export interface SupabasePackageDiscountRow {
  package_name: string;
  percent: number;
}

export interface SupabaseContactRequestRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  service: string | null;
  message: string;
  status: string;
  source_page: string | null;
  desired_date: string | null;
  delivery_link: string | null;
  created_at: string;
}

export interface SupabaseIncaricoRow {
  id: string;
  access_token: string;
  contact_request_id?: string | null;
  client_name: string;
  client_email: string;
  package_name: string;
  base_amount_cents: number;
  agreed_amount_cents: number | null;
  status: string;
  delivery_link: string | null;
  contract_signed_at: string | null;
  contract_signature: string | null;
  contract_version: string | null;
  deposit_paid_at: string | null;
  balance_paid_at: string | null;
  created_at: string;
}

export function resolvePackageFromServiceName(
  serviceName: string | null | undefined,
  packages: AgencyPackage[] = DEFAULT_PACKAGES
): AgencyPackage {
  const normalized = (serviceName ?? '').trim().toLowerCase();
  if (!normalized) {
    return packages.find((p) => p.id === 'sito_aziendale') ?? packages[0];
  }
  const matchedById = packages.find(
    (p) =>
      SITE_PACKAGE_NAMES[p.id].toLowerCase() === normalized ||
      p.name.toLowerCase() === normalized ||
      normalized.includes(SITE_PACKAGE_NAMES[p.id].toLowerCase()) ||
      normalized.includes(p.name.toLowerCase())
  );
  return matchedById ?? packages.find((p) => p.id === 'sito_aziendale') ?? packages[0];
}

export function mapSiteRequestStatusToLocal(siteStatus: string): RequestStatus {
  const s = (siteStatus ?? '').trim().toLowerCase();
  if (s === 'in corso') return 'in_valutazione';
  if (s === 'cliente') return 'accettata';
  if (s === 'chiusa') return 'archiviata';
  if (s === 'preventivo_inviato') return 'preventivo_inviato';
  return 'nuova';
}

export function mapLocalRequestStatusToSite(
  localStatus: RequestStatus
): 'new' | 'in corso' | 'cliente' | 'chiusa' {
  switch (localStatus) {
    case 'in_valutazione':
    case 'preventivo_inviato':
      return 'in corso';
    case 'accettata':
      return 'cliente';
    case 'archiviata':
      return 'chiusa';
    case 'nuova':
    default:
      return 'new';
  }
}

export function mergePackageDiscountsFromSupabase(
  basePackages: AgencyPackage[],
  discountRows: SupabasePackageDiscountRow[]
): AgencyPackage[] {
  return basePackages.map((pkg) => {
    const canonical = SITE_PACKAGE_NAMES[pkg.id];
    const row = discountRows.find(
      (d) =>
        (d.package_name ?? '').trim().toLowerCase() === canonical.toLowerCase() ||
        (d.package_name ?? '').trim().toLowerCase() === pkg.name.toLowerCase()
    );
    return {
      ...pkg,
      sitePackageName: canonical,
      discountPercent: row ? clampDiscountPercent(row.percent) : 0,
    };
  });
}

export function mapSupabaseContactRequest(
  row: SupabaseContactRequestRow,
  packages: AgencyPackage[],
  incarichi: SupabaseIncaricoRow[] = []
): ClientRequest {
  const matchedPkg = resolvePackageFromServiceName(row.service, packages);
  const appliedPrice = calculateDiscountedPrice(
    matchedPkg.basePrice,
    matchedPkg.discountPercent
  );
  const linkedIncarico = incarichi.find(
    (inc) =>
      (inc.contact_request_id && inc.contact_request_id === row.id) ||
      inc.client_email.toLowerCase() === row.email.toLowerCase()
  );

  return {
    id: row.id,
    clientName: row.name,
    email: row.email,
    phone: row.phone ?? '',
    packageId: matchedPkg.id,
    packageName: row.service ? row.service.toUpperCase() : matchedPkg.name,
    appliedPrice:
      linkedIncarico?.agreed_amount_cents
        ? Math.round(linkedIncarico.agreed_amount_cents) / 100
        : appliedPrice,
    discountPercentAtRequest: matchedPkg.discountPercent,
    status: mapSiteRequestStatusToLocal(row.status),
    source: 'luancerco.it',
    sourcePage: row.source_page ?? undefined,
    desiredDate: row.desired_date ?? undefined,
    deliveryLink: row.delivery_link ?? undefined,
    notes: row.message ?? '',
    createdAt: row.created_at,
    convertedProjectId: linkedIncarico?.id,
  };
}

function mapIncaricoStatusToProjectStatus(inc: SupabaseIncaricoRow): ProjectStatus {
  const s = (inc.status ?? '').toLowerCase();
  if (s === 'completato' || s === 'consegnato' || inc.balance_paid_at) {
    return 'consegnato';
  }
  if (inc.delivery_link) return 'pronto_consegna';
  if (s === 'revisione') return 'revisione';
  return 'in_corso';
}

function computeIncaricoProgress(inc: SupabaseIncaricoRow): number {
  if (inc.balance_paid_at || inc.status === 'completato') return 100;
  if (inc.delivery_link) return 90;
  if (inc.deposit_paid_at) return 55;
  if (inc.contract_signed_at) return 30;
  if (inc.agreed_amount_cents) return 20;
  return 10;
}

export function mapSupabaseIncaricoToProject(
  inc: SupabaseIncaricoRow,
  packages: AgencyPackage[]
): AgencyProject {
  const pkg = resolvePackageFromServiceName(inc.package_name, packages);
  const cents = inc.agreed_amount_cents ?? inc.base_amount_cents ?? pkg.basePrice * 100;
  return {
    id: inc.id,
    title: `${inc.client_name} — ${inc.package_name.toUpperCase()}`,
    clientId: inc.client_email.toLowerCase(),
    clientName: inc.client_name,
    clientEmail: inc.client_email,
    packageId: pkg.id,
    packageName: inc.package_name.toUpperCase(),
    lockedPrice: Math.round(cents) / 100,
    progress: computeIncaricoProgress(inc),
    status: mapIncaricoStatusToProjectStatus(inc),
    deliveryDate: inc.created_at.slice(0, 10),
    accessToken: inc.access_token,
    deliveryLink: inc.delivery_link ?? undefined,
    depositPaidAt: inc.deposit_paid_at,
    balancePaidAt: inc.balance_paid_at,
  };
}

export function mapSupabaseIncaricoToContract(inc: SupabaseIncaricoRow): AgencyContract {
  const cents = inc.agreed_amount_cents ?? inc.base_amount_cents;
  const status = inc.contract_signed_at
    ? 'firmato'
    : inc.agreed_amount_cents
    ? 'inviato'
    : 'da_inviare';

  return {
    id: `ctr_${inc.id}`,
    projectId: inc.id,
    projectTitle: `${inc.client_name} — ${inc.package_name.toUpperCase()}`,
    clientName: inc.client_name,
    clientEmail: inc.client_email,
    packageName: inc.package_name.toUpperCase(),
    amount: Math.round(cents) / 100,
    status,
    signature: inc.contract_signature,
    signedAt: inc.contract_signed_at,
    privatePath: `/progetto/${inc.access_token}`,
    updatedAt: inc.contract_signed_at ?? inc.created_at,
  };
}

export function buildClientsFromSupabaseData(
  requests: SupabaseContactRequestRow[],
  incarichi: SupabaseIncaricoRow[]
): ClientRecord[] {
  const byEmail = new Map<string, ClientRecord>();

  for (const inc of incarichi) {
    const emailKey = inc.client_email.toLowerCase();
    if (!byEmail.has(emailKey)) {
      byEmail.set(emailKey, {
        id: emailKey,
        name: inc.client_name,
        email: inc.client_email,
        phone: '',
        whatsappPhone: '',
        createdAt: inc.created_at,
      });
    }
  }

  for (const req of requests) {
    const emailKey = req.email.toLowerCase();
    const existing = byEmail.get(emailKey);
    if (!existing) {
      byEmail.set(emailKey, {
        id: emailKey,
        name: req.name,
        email: req.email,
        phone: req.phone ?? '',
        whatsappPhone: req.phone ?? '',
        notes: req.message,
        createdAt: req.created_at,
      });
    } else if (!existing.phone && req.phone) {
      existing.phone = req.phone;
      existing.whatsappPhone = req.phone;
    }
  }

  return Array.from(byEmail.values());
}
