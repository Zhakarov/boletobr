import { describe, expect, it } from 'vitest';
import {
  isValidUtilityBarcode,
  isValidUtilityTypeableLine,
  parseUtilityBill,
  utilityBarcodeToTypeableLine,
  utilityTypeableLineToBarcode,
} from '../src/utilityBill';
import { UTILITY_BILL } from './fixtures';

describe('utility bill conversions', () => {
  it('converts typeable line -> barcode', () => {
    expect(utilityTypeableLineToBarcode(UTILITY_BILL.typeableLine)).toBe(UTILITY_BILL.barcode);
  });

  it('converts barcode -> typeable line', () => {
    expect(utilityBarcodeToTypeableLine(UTILITY_BILL.barcode)).toBe(UTILITY_BILL.typeableLine);
  });

  it('round-trips', () => {
    expect(
      utilityBarcodeToTypeableLine(utilityTypeableLineToBarcode(UTILITY_BILL.typeableLine)),
    ).toBe(UTILITY_BILL.typeableLine);
  });
});

describe('utility bill validation', () => {
  it('accepts the verified codes', () => {
    expect(isValidUtilityTypeableLine(UTILITY_BILL.typeableLine)).toBe(true);
    expect(isValidUtilityBarcode(UTILITY_BILL.barcode)).toBe(true);
  });

  it('rejects a corrupted line', () => {
    const corrupted = `${UTILITY_BILL.typeableLine.slice(0, 5)}9${UTILITY_BILL.typeableLine.slice(6)}`;
    expect(isValidUtilityTypeableLine(corrupted)).toBe(false);
  });

  it('rejects a non-utility code', () => {
    expect(isValidUtilityBarcode(`7${UTILITY_BILL.barcode.slice(1)}`)).toBe(false);
  });
});

describe('parseUtilityBill', () => {
  it('parses the typeable line', () => {
    const info = parseUtilityBill(UTILITY_BILL.typeableLine);
    expect(info.type).toBe('utility-bill');
    expect(info.valid).toBe(true);
    expect(info.barcode).toBe(UTILITY_BILL.barcode);
    expect(info.amount).toBe(UTILITY_BILL.amount);
    expect(info.amountInCents).toBe(UTILITY_BILL.amountInCents);
    expect(info.segment?.code).toBe(UTILITY_BILL.segmentCode);
    expect(info.segment?.name).toBe(UTILITY_BILL.segmentName);
    expect(info.dueDate).toBeNull();
  });

  it('parses the barcode into the same typeable line', () => {
    const info = parseUtilityBill(UTILITY_BILL.barcode);
    expect(info.typeableLine).toBe(UTILITY_BILL.typeableLine);
  });
});
