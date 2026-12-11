import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PACKAGES } from './pricing';
import {
  SITE_PACKAGE_NAMES,
  buildClientsFromSupabaseData,
  mapLocalProjectStatusToIncarico,
  mapLocalRequestStatusToSite,
  mapSiteRequestStatusToLocal,
  mapSupabaseContactRequest,
  mapSupabaseIncaricoToContract,
  mapSupabaseIncaricoToProject,
  mergePackageDiscountsFromSupabase,
  resolvePackageFromServiceName,
} from './luancerMapper';

test('SITE_PACKAGE_NAMES maps all 6 package IDs to canonical Title Case names on luancerco.it', () => {
  assert.equal(SITE_PACKAGE_NAMES.landing_campagna, 'Landing Campagna');
  assert.equal(SITE_PACKAGE_NAMES.sito_professionista, 'Sito Professionista');
  assert.equal(SITE_PACKAGE_NAMES.sito_aziendale, 'Sito Aziendale');
  assert.equal(SITE_PACKAGE_NAMES.sito_prenotazioni, 'Sito Prenotazioni');
  assert.equal(SITE_PACKAGE_NAMES.ecommerce_start, 'E-commerce Start');
  assert.equal(SITE_PACKAGE_NAMES.ecommerce_growth, 'E-commerce Growth');
});

test('mergePackageDiscountsFromSupabase merges live package_discounts rows cleanly', () => {
  const merged = mergePackageDiscountsFromSupabase(DEFAULT_PACKAGES, [
    { package_name: 'Sito Aziendale', percent: 20 },
    { package_name: 'E-commerce Start', percent: 10 },
  ]);
  const aziendale = merged.find((p) => p.id === 'sito_aziendale');
  const start = merged.find((p) => p.id === 'ecommerce_start');
  const landing = merged.find((p) => p.id === 'landing_campagna');

  assert.equal(aziendale?.discountPercent, 20);
  assert.equal(start?.discountPercent, 10);
  assert.equal(landing?.discountPercent, 0);
});

test('status mappers translate between luancerco.it Supabase statuses and local labels', () => {
  assert.equal(mapSiteRequestStatusToLocal('new'), 'nuova');
  assert.equal(mapSiteRequestStatusToLocal('in corso'), 'in_valutazione');
  assert.equal(mapSiteRequestStatusToLocal('cliente'), 'accettata');
  assert.equal(mapSiteRequestStatusToLocal('chiusa'), 'archiviata');

  assert.equal(mapLocalRequestStatusToSite('nuova'), 'new');
  assert.equal(mapLocalRequestStatusToSite('in_valutazione'), 'in corso');
  assert.equal(mapLocalRequestStatusToSite('preventivo_inviato'), 'in corso');
  assert.equal(mapLocalRequestStatusToSite('accettata'), 'cliente');
  assert.equal(mapLocalRequestStatusToSite('archiviata'), 'chiusa');

  assert.equal(mapLocalProjectStatusToIncarico('in_corso'), 'trattativa');
  assert.equal(mapLocalProjectStatusToIncarico('revisione'), 'revisione');
  assert.equal(mapLocalProjectStatusToIncarico('pronto_consegna'), 'completato');
  assert.equal(mapLocalProjectStatusToIncarico('consegnato'), 'completato');
});

test('mapSupabaseContactRequest maps contact_requests row with discounted price and delivery link', () => {
  const packages = mergePackageDiscountsFromSupabase(DEFAULT_PACKAGES, [
    { package_name: 'Sito Aziendale', percent: 15 },
  ]);

  const mapped = mapSupabaseContactRequest(
    {
      id: 'uuid-1',
      name: 'Elena Ferraro',
      email: 'elena@ferraro.it',
      phone: '+39 348 1234567',
      service: 'Sito Aziendale',
      message: 'Vorrei un sito per il mio studio.',
      status: 'new',
      source_page: '/prezzi',
      desired_date: '2026-12-20',
      delivery_link: 'https://demo.luancerco.it',
      created_at: '2026-12-03T10:00:00Z',
    },
    packages
  );

  assert.equal(mapped.clientName, 'Elena Ferraro');
  assert.equal(mapped.packageId, 'sito_aziendale');
  assert.equal(mapped.appliedPrice, 671.5);
  assert.equal(mapped.status, 'nuova');
  assert.equal(mapped.sourcePage, '/prezzi');
  assert.equal(mapped.deliveryLink, 'https://demo.luancerco.it');
});

test('mappers handle nullable or incomplete Supabase fields gracefully without throwing', () => {
  const mapped = mapSupabaseContactRequest(
    {
      id: 'uuid-null',
      name: '' as string,
      email: null as unknown as string,
      phone: null,
      service: null,
      message: '',
      status: 'new',
      source_page: null,
      desired_date: null,
      delivery_link: null,
      created_at: null as unknown as string,
    },
    DEFAULT_PACKAGES,
    [
      {
        id: 'inc-null',
        access_token: 'tok',
        client_name: null as unknown as string,
        client_email: null as unknown as string,
        package_name: null as unknown as string,
        base_amount_cents: 29000,
        agreed_amount_cents: null,
        status: 'trattativa',
        delivery_link: null,
        contract_signed_at: null,
        contract_signature: null,
        contract_version: null,
        deposit_paid_at: null,
        balance_paid_at: null,
        created_at: null as unknown as string,
      },
    ]
  );

  assert.equal(mapped.clientName, 'Cliente senza nome');
  assert.equal(mapped.phone, '');
  assert.equal(mapped.packageId, 'sito_aziendale');

  const proj = mapSupabaseIncaricoToProject(
    {
      id: 'inc-null',
      access_token: 'tok',
      client_name: null as unknown as string,
      client_email: null as unknown as string,
      package_name: null as unknown as string,
      base_amount_cents: 29000,
      agreed_amount_cents: null,
      status: 'trattativa',
      delivery_link: null,
      contract_signed_at: null,
      contract_signature: null,
      contract_version: null,
      deposit_paid_at: null,
      balance_paid_at: null,
      created_at: null as unknown as string,
    },
    DEFAULT_PACKAGES
  );
  assert.equal(proj.clientName, 'Cliente');
});

test('mapSupabaseIncaricoToProject and Contract convert cents to Euro and preserve signature status', () => {
  const inc = {
    id: 'inc-1',
    access_token: 'tok-xyz',
    client_name: 'Lorenzo Valori',
    client_email: 'lorenzo@casavalori.it',
    package_name: 'E-commerce Growth',
    base_amount_cents: 199000,
    agreed_amount_cents: 179000,
    status: 'in_corso',
    delivery_link: null,
    contract_signed_at: '2026-12-02T14:00:00Z',
    contract_signature: 'Lorenzo Valori',
    contract_version: '1.0',
    deposit_paid_at: '2026-12-02T15:00:00Z',
    balance_paid_at: null,
    created_at: '2026-12-01T10:00:00Z',
  };

  const project = mapSupabaseIncaricoToProject(inc, DEFAULT_PACKAGES);
  const contract = mapSupabaseIncaricoToContract(inc);

  assert.equal(project.lockedPrice, 1790);
  assert.equal(project.progress, 55);
  assert.equal(project.accessToken, 'tok-xyz');

  assert.equal(contract.amount, 1790);
  assert.equal(contract.status, 'firmato');
  assert.equal(contract.signature, 'Lorenzo Valori');
  assert.equal(contract.privatePath, '/progetto/tok-xyz');
});

test('resolvePackageFromServiceName falls back gracefully and buildClientsFromSupabaseData deduplicates by email', () => {
  assert.equal(resolvePackageFromServiceName('E-commerce Start').id, 'ecommerce_start');
  const clients = buildClientsFromSupabaseData(
    [
      {
        id: 'r1',
        name: 'Marco',
        email: 'MARCO@test.it',
        phone: '+39 333 1112222',
        service: 'Landing Campagna',
        message: 'Ciao',
        status: 'new',
        source_page: null,
        desired_date: null,
        delivery_link: null,
        created_at: '2026-12-03T08:00:00Z',
      },
    ],
    [
      {
        id: 'i1',
        access_token: 'abc',
        client_name: 'Marco',
        client_email: 'marco@test.it',
        package_name: 'Landing Campagna',
        base_amount_cents: 29000,
        agreed_amount_cents: 29000,
        status: 'in_corso',
        delivery_link: null,
        contract_signed_at: null,
        contract_signature: null,
        contract_version: null,
        deposit_paid_at: null,
        balance_paid_at: null,
        created_at: '2026-12-03T09:00:00Z',
      },
    ]
  );

  assert.equal(clients.length, 1);
  assert.equal(clients[0].phone, '+39 333 1112222');
});
