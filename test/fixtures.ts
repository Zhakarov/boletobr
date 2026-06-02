/**
 * Real, hand-verified fixtures (check digits computed by hand against the
 * FEBRABAN módulo 10 / módulo 11 spec).
 */

export const BANK_SLIP = {
  typeableLine: '23790448095616862379336011058009740430000124020',
  barcode: '23797404300001240200448056168623793601105800',
  masked: '23790.44809 56168.623793 36011.058009 7 40430000124020',
  bankCode: '237',
  bankName: 'Bradesco',
  amount: 1240.2,
  amountInCents: 124020,
  factor: 4043,
  // Resolved relative to a reference date near issuance to pin the factor cycle.
  referenceDate: new Date('2009-06-01T00:00:00Z'),
  dueDate: { year: 2008, month: 10 /* November (0-indexed) */, day: 1 },
} as const;

export const UTILITY_BILL = {
  typeableLine: '896100000000599800010119053332010064260000157446',
  barcode: '89610000000599800010110533320100626000015744',
  segmentCode: '9',
  segmentName: 'Uso exclusivo do banco',
  amount: 59.98,
  amountInCents: 5998,
} as const;
