import { supabase } from '../lib/supabaseClient';
import { DEFAULT_PACKAGES } from '../lib/pricing';
import {
  SITE_PACKAGE_NAMES,
  buildClientsFromSupabaseData,
  mapLocalProjectStatusToIncarico,
  mapLocalRequestStatusToSite,
  mapSupabaseContactRequest,
  mapSupabaseIncaricoToContract,
  mapSupabaseIncaricoToProject,
  mergePackageDiscountsFromSupabase,
  type SupabaseContactRequestRow,
  type SupabaseIncaricoRow,
  type SupabasePackageDiscountRow,
} from '../lib/luancerMapper';
import type {
  AgencyPackage,
  AgencyStoreState,
  AgendaEvent,
  ClientRequest,
  PackageId,
  ProjectStatus,
  RequestStatus,
} from '../types/agency';

export async function fetchLiveAgencyData(
  fallbackAgenda: AgendaEvent[]
): Promise<AgencyStoreState> {
  const [discountsRes, requestsRes, incarichiRes] = await Promise.all([
    supabase.from('package_discounts').select('*'),
    supabase
      .from('contact_requests')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('incarichi')
      .select('*')
      .order('created_at', { ascending: false }),
  ]);

  if (discountsRes.error) throw new Error(discountsRes.error.message);
  if (requestsRes.error) throw new Error(requestsRes.error.message);
  if (incarichiRes.error) throw new Error(incarichiRes.error.message);

  const discountRows = (discountsRes.data ?? []) as SupabasePackageDiscountRow[];
  const requestRows = (requestsRes.data ?? []) as SupabaseContactRequestRow[];
  const incaricoRows = (incarichiRes.data ?? []) as SupabaseIncaricoRow[];

  const packages = mergePackageDiscountsFromSupabase(DEFAULT_PACKAGES, discountRows);
  const requests = requestRows.map((row) =>
    mapSupabaseContactRequest(row, packages, incaricoRows)
  );
  const projects = incaricoRows.map((inc) =>
    mapSupabaseIncaricoToProject(inc, packages)
  );
  const contracts = incaricoRows
    .filter((inc) => inc.agreed_amount_cents || inc.contract_signed_at)
    .map(mapSupabaseIncaricoToContract);
  const clients = buildClientsFromSupabaseData(requestRows, incaricoRows);

  return {
    packages,
    requests,
    projects,
    clients,
    contracts,
    agenda: fallbackAgenda,
    lastSyncedAt: new Date().toISOString(),
  };
}

export async function savePackageDiscountLive(
  packageId: PackageId,
  percent: number
): Promise<void> {
  const packageName = SITE_PACKAGE_NAMES[packageId];
  const { error } = await supabase
    .from('package_discounts')
    .upsert({ package_name: packageName, percent }, { onConflict: 'package_name' });
  if (error) {
    throw new Error(error.message);
  }
}

export async function updateRequestStatusLive(
  requestId: string,
  status: RequestStatus
): Promise<void> {
  const siteStatus = mapLocalRequestStatusToSite(status);
  const { error } = await supabase
    .from('contact_requests')
    .update({ status: siteStatus })
    .eq('id', requestId);
  if (error) {
    throw new Error(error.message);
  }
}

export async function updateRequestDeliveryLinkLive(
  requestId: string,
  deliveryLink: string
): Promise<void> {
  const { error } = await supabase
    .from('contact_requests')
    .update({ delivery_link: deliveryLink || null })
    .eq('id', requestId);
  if (error) {
    throw new Error(error.message);
  }
}

export async function updateIncaricoStatusLive(
  incaricoId: string,
  status: ProjectStatus
): Promise<void> {
  const mappedStatus = mapLocalProjectStatusToIncarico(status);
  const { error } = await supabase
    .from('incarichi')
    .update({ status: mappedStatus })
    .eq('id', incaricoId);
  if (error) {
    throw new Error(error.message);
  }
}

export async function insertRequestLive(req: ClientRequest): Promise<void> {
  const pkgName = SITE_PACKAGE_NAMES[req.packageId] ?? req.packageName;
  const { error } = await supabase.from('contact_requests').insert({
    name: req.clientName,
    email: req.email,
    phone: req.phone || null,
    service: pkgName,
    message: req.notes,
    status: mapLocalRequestStatusToSite(req.status),
    source_page: 'area-riservata-mobile',
  });
  if (error) {
    throw new Error(error.message);
  }
}

export async function createIncaricoFromRequestLive(
  req: ClientRequest,
  packages: AgencyPackage[]
): Promise<void> {
  const pkg = packages.find((p) => p.id === req.packageId);
  const baseCents = Math.round((pkg?.basePrice ?? req.appliedPrice) * 100);
  const agreedCents = Math.round(req.appliedPrice * 100);
  const packageName = SITE_PACKAGE_NAMES[req.packageId] ?? req.packageName;
  const accessToken =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 20)
      : `lu_${Date.now()}`;

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    req.id
  );
  const basePayload = {
    access_token: accessToken,
    client_name: req.clientName,
    client_email: req.email,
    package_name: packageName,
    base_amount_cents: baseCents,
    agreed_amount_cents: agreedCents,
    status: 'trattativa',
  };

  let { error: incError } = await supabase.from('incarichi').insert({
    ...basePayload,
    ...(isUuid ? { contact_request_id: req.id } : {}),
  });

  if (incError && isUuid && incError.message.includes('contact_request_id')) {
    const retry = await supabase.from('incarichi').insert(basePayload);
    incError = retry.error;
  }

  if (incError) {
    throw new Error(incError.message);
  }

  await supabase
    .from('contact_requests')
    .update({ status: 'cliente' })
    .eq('id', req.id);
}

export function subscribeToLuancerRealtime(onChange: () => void): () => void {
  const channel = supabase
    .channel('luancerco-mobile-sync')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'contact_requests' },
      onChange
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'package_discounts' },
      onChange
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'incarichi' },
      onChange
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
