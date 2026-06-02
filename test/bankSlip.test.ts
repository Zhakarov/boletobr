import { describe, expect, it } from 'vitest';
import {
  bankSlipBarcodeToTypeableLine,
  bankSlipTypeableLineToBarcode,
  isValidBankSlipBarcode,
  isValidBankSlipTypeableLine,
  parseBankSlip,
} from '../src/bankSlip';
import { BANK_SLIP } from './fixtures';

describe('bank slip conversions', () => {
  it('converts typeable line -> barcode', () => {
    expect(bankSlipTypeableLineToBarcode(BANK_SLIP.typeableLine)).toBe(BANK_SLIP.barcode);
  });

  it('converts barcode -> typeable line', () => {
    expect(bankSlipBarcodeToTypeableLine(BANK_SLIP.barcode)).toBe(BANK_SLIP.typeableLine);
  });

  it('round-trips', () => {
    expect(
      bankSlipBarcodeToTypeableLine(bankSlipTypeableLineToBarcode(BANK_SLIP.typeableLine)),
    ).toBe(BANK_SLIP.typeableLine);
  });
});

describe('bank slip validation', () => {
  it('accepts the verified codes', () => {
    expect(isValidBankSlipTypeableLine(BANK_SLIP.typeableLine)).toBe(true);
    expect(isValidBankSlipBarcode(BANK_SLIP.barcode)).toBe(true);
  });

  it('rejects a corrupted line', () => {
    const corrupted = `3${BANK_SLIP.typeableLine.slice(1)}`;
    expect(isValidBankSlipTypeableLine(corrupted)).toBe(false);
  });

  it('rejects wrong lengths', () => {
    expect(isValidBankSlipTypeableLine('123')).toBe(false);
    expect(isValidBankSlipBarcode('123')).toBe(false);
  });
});

describe('parseBankSlip', () => {
  it('parses the typeable line', () => {
    const info = parseBankSlip(BANK_SLIP.typeableLine, {
      referenceDate: BANK_SLIP.referenceDate,
    });
    expect(info.type).toBe('bank-slip');
    expect(info.valid).toBe(true);
    expect(info.barcode).toBe(BANK_SLIP.barcode);
    expect(info.typeableLine).toBe(BANK_SLIP.typeableLine);
    expect(info.amount).toBe(BANK_SLIP.amount);
    expect(info.amountInCents).toBe(BANK_SLIP.amountInCents);
    expect(info.bank?.code).toBe(BANK_SLIP.bankCode);
    expect(info.bank?.name).toBe(BANK_SLIP.bankName);
    expect(info.dueDate?.getUTCFullYear()).toBe(BANK_SLIP.dueDate.year);
  });

  it('parses the barcode into the same typeable line', () => {
    const info = parseBankSlip(BANK_SLIP.barcode);
    expect(info.typeableLine).toBe(BANK_SLIP.typeableLine);
    expect(info.amountInCents).toBe(BANK_SLIP.amountInCents);
  });
});
