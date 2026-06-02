import { getBank } from './banks';
import { mod10, mod11 } from './checkDigits';
import { fatorToDate } from './dueDate';
import type { BoletoInfo, ParseOptions } from './types';

/** Converts a 44-digit bank-slip barcode into its 47-digit typeable line. */
export function bankSlipBarcodeToTypeableLine(barcode: string): string {
  const field1 = barcode.slice(0, 4) + barcode.slice(19, 24);
  const field2 = barcode.slice(24, 34);
  const field3 = barcode.slice(34, 44);
  const generalCheckDigit = barcode.slice(4, 5);
  const factorAndAmount = barcode.slice(5, 19);
  return (
    `${field1}${mod10(field1)}` +
    `${field2}${mod10(field2)}` +
    `${field3}${mod10(field3)}` +
    generalCheckDigit +
    factorAndAmount
  );
}

/** Converts a 47-digit bank-slip typeable line into its 44-digit barcode. */
export function bankSlipTypeableLineToBarcode(line: string): string {
  const bankAndCurrency = line.slice(0, 4);
  const freeField = line.slice(4, 9) + line.slice(10, 20) + line.slice(21, 31);
  const generalCheckDigit = line.slice(32, 33);
  const factorAndAmount = line.slice(33, 47);
  return bankAndCurrency + generalCheckDigit + factorAndAmount + freeField;
}

/** Validates the general check digit (módulo 11) of a 44-digit barcode. */
export function isValidBankSlipBarcode(barcode: string): boolean {
  if (barcode.length !== 44 || !/^\d+$/.test(barcode)) return false;
  const generalCheckDigit = Number(barcode.slice(4, 5));
  const base = barcode.slice(0, 4) + barcode.slice(5);
  return mod11(base) === generalCheckDigit;
}

/** Validates the three field check digits (módulo 10) and the general one. */
export function isValidBankSlipTypeableLine(line: string): boolean {
  if (line.length !== 47 || !/^\d+$/.test(line)) return false;
  const fields: Array<[string, number]> = [
    [line.slice(0, 9), Number(line.slice(9, 10))],
    [line.slice(10, 20), Number(line.slice(20, 21))],
    [line.slice(21, 31), Number(line.slice(31, 32))],
  ];
  for (const [data, checkDigit] of fields) {
    if (mod10(data) !== checkDigit) return false;
  }
  return isValidBankSlipBarcode(bankSlipTypeableLineToBarcode(line));
}

/** Parses a bank slip from its 44-digit barcode or 47-digit typeable line. */
export function parseBankSlip(digits: string, options: ParseOptions = {}): BoletoInfo {
  let barcode: string;
  let typeableLine: string;
  let valid: boolean;

  if (digits.length === 47) {
    typeableLine = digits;
    barcode = bankSlipTypeableLineToBarcode(digits);
    valid = isValidBankSlipTypeableLine(digits);
  } else if (digits.length === 44) {
    barcode = digits;
    typeableLine = bankSlipBarcodeToTypeableLine(digits);
    valid = isValidBankSlipBarcode(digits);
  } else {
    throw new Error(
      `Invalid bank slip: expected 44 or 47 digits, got ${digits.length}`,
    );
  }

  const factor = Number(barcode.slice(5, 9));
  const amountInCents = Number(barcode.slice(9, 19));

  return {
    type: 'bank-slip',
    valid,
    barcode,
    typeableLine,
    amount: amountInCents / 100,
    amountInCents,
    dueDate: fatorToDate(factor, options),
    bank: getBank(barcode.slice(0, 3)),
  };
}
