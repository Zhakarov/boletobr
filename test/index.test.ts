import { describe, expect, it } from 'vitest';
import { detectType, isValid, parse, toBarcode, toTypeableLine } from '../src/index';
import { BANK_SLIP, UTILITY_BILL } from './fixtures';

describe('detectType', () => {
  it('classifies by length and leading digit', () => {
    expect(detectType(BANK_SLIP.typeableLine)).toBe('bank-slip');
    expect(detectType(BANK_SLIP.barcode)).toBe('bank-slip');
    expect(detectType(UTILITY_BILL.typeableLine)).toBe('utility-bill');
    expect(detectType(UTILITY_BILL.barcode)).toBe('utility-bill');
    expect(detectType('123')).toBe('unknown');
  });
});

describe('isValid', () => {
  it('accepts valid codes (masked or not)', () => {
    expect(isValid(BANK_SLIP.typeableLine)).toBe(true);
    expect(isValid(BANK_SLIP.masked)).toBe(true);
    expect(isValid(UTILITY_BILL.typeableLine)).toBe(true);
  });

  it('rejects junk', () => {
    expect(isValid('not a boleto')).toBe(false);
    expect(isValid(`3${BANK_SLIP.typeableLine.slice(1)}`)).toBe(false);
  });
});

describe('parse', () => {
  it('accepts masked input', () => {
    expect(parse(BANK_SLIP.masked).barcode).toBe(BANK_SLIP.barcode);
  });

  it('returns valid:false (does not throw) for a bad check digit', () => {
    const info = parse(`3${BANK_SLIP.typeableLine.slice(1)}`);
    expect(info.valid).toBe(false);
  });

  it('throws on unrecognized length', () => {
    expect(() => parse('123456')).toThrow();
  });
});

describe('toBarcode / toTypeableLine', () => {
  it('converts both directions for bank slips', () => {
    expect(toBarcode(BANK_SLIP.typeableLine)).toBe(BANK_SLIP.barcode);
    expect(toTypeableLine(BANK_SLIP.barcode)).toBe(BANK_SLIP.typeableLine);
  });

  it('converts both directions for utility bills', () => {
    expect(toBarcode(UTILITY_BILL.typeableLine)).toBe(UTILITY_BILL.barcode);
    expect(toTypeableLine(UTILITY_BILL.barcode)).toBe(UTILITY_BILL.typeableLine);
  });

  it('is idempotent when already in the target format', () => {
    expect(toBarcode(BANK_SLIP.barcode)).toBe(BANK_SLIP.barcode);
    expect(toTypeableLine(BANK_SLIP.typeableLine)).toBe(BANK_SLIP.typeableLine);
  });
});
