import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PACKAGES,
  buildWhatsAppUrl,
  calculateDiscountedPrice,
  clampDiscountPercent,
  convertRequestToProjectPayload,
  countActionableRequests,
  formatEuro,
} from './pricing';
import type { ClientRecord, ClientRequest } from '../types/agency';

test('clampDiscountPercent clamps invalid and out-of-range values between 0 and 90', () => {
  assert.equal(clampDiscountPercent(-10), 0);
  assert.equal(clampDiscountPercent(0), 0);
  assert.equal(clampDiscountPercent(15), 15);
  assert.equal(clampDiscountPercent('25'), 25);
  assert.equal(clampDiscountPercent(95), 90);
  assert.equal(clampDiscountPercent('abc'), 0);
});

test('calculateDiscountedPrice applies discount accurately on agency packages', () => {
  assert.equal(calculateDiscountedPrice(290, 0), 290);
  assert.equal(calculateDiscountedPrice(790, 15), 671.5);
  assert.equal(calculateDiscountedPrice(1290, 10), 1161);
  assert.equal(calculateDiscountedPrice(1990, 20), 1592);
});

test('formatEuro formats Italian Euro amounts with dot thousands and comma decimals', () => {
  assert.equal(formatEuro(290), '290,00 €');
  assert.equal(formatEuro(671.5), '671,50 €');
  assert.equal(formatEuro(1290), '1.290,00 €');
  assert.equal(formatEuro(1990), '1.990,00 €');
});

test('DEFAULT_PACKAGES includes all 6 LUANCER & CO. packages at expected base prices', () => {
  assert.equal(DEFAULT_PACKAGES.length, 6);
  const map = Object.fromEntries(DEFAULT_PACKAGES.map((p) => [p.name, p.basePrice]));
  assert.equal(map['LANDING CAMPAGNA'], 290);
  assert.equal(map['SITO PROFESSIONISTA'], 490);
  assert.equal(map['SITO AZIENDALE'], 790);
  assert.equal(map['SITO PRENOTAZIONI'], 990);
  assert.equal(map['E-COMMERCE START'], 1290);
  assert.equal(map['E-COMMERCE GROWTH'], 1990);
});

test('buildWhatsAppUrl normalizes Italian phone numbers and encodes message', () => {
  const url = buildWhatsAppUrl('+39 347 123 4567', 'Ciao Giulia!');
  assert.equal(url, 'https://wa.me/393471234567?text=Ciao%20Giulia!');

  const localMobileUrl = buildWhatsAppUrl('3471234567', 'Test');
  assert.equal(localMobileUrl, 'https://wa.me/393471234567?text=Test');
});

test('convertRequestToProjectPayload locks the request appliedPrice and creates linked contract', () => {
  const req: ClientRequest = {
    id: 'req_1',
    clientName: 'Marco Bellini',
    companyName: 'Studio Bellini',
    email: 'marco@studiobellini.it',
    phone: '+39 333 9876543',
    packageId: 'sito_aziendale',
    packageName: 'SITO AZIENDALE',
    appliedPrice: 671.5,
    discountPercentAtRequest: 15,
    status: 'accettata',
    source: 'luancerco.it',
    notes: 'Restyling sito studio legale',
    createdAt: '2026-12-03T09:30:00.000Z',
  };

  const existingClients: ClientRecord[] = [];
  const res = convertRequestToProjectPayload(req, existingClients, '2026-12-03T10:00:00.000Z');

  assert.equal(res.isNewClient, true);
  assert.equal(res.project.lockedPrice, 671.5);
  assert.equal(res.project.packageName, 'SITO AZIENDALE');
  assert.equal(res.contract.amount, 671.5);
  assert.equal(res.contract.status, 'da_inviare');
  assert.equal(res.contract.projectId, res.project.id);
});

test('countActionableRequests counts nuova and in_valutazione requests', () => {
  const sample: ClientRequest[] = [
    {
      id: '1',
      clientName: 'A',
      email: 'a@test.it',
      phone: '3331112222',
      packageId: 'landing_campagna',
      packageName: 'LANDING CAMPAGNA',
      appliedPrice: 290,
      discountPercentAtRequest: 0,
      status: 'nuova',
      source: 'luancerco.it',
      notes: '',
      createdAt: '2026-12-03T08:00:00.000Z',
    },
    {
      id: '2',
      clientName: 'B',
      email: 'b@test.it',
      phone: '3331112223',
      packageId: 'sito_aziendale',
      packageName: 'SITO AZIENDALE',
      appliedPrice: 790,
      discountPercentAtRequest: 0,
      status: 'archiviata',
      source: 'luancerco.it',
      notes: '',
      createdAt: '2026-12-02T08:00:00.000Z',
    },
  ];
  assert.equal(countActionableRequests(sample), 1);
});
