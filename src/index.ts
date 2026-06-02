import {
  bankSlipBarcodeToTypeableLine,
  bankSlipTypeableLineToBarcode,
  isValidBankSlipBarcode,
  isValidBankSlipTypeableLine,
  parseBankSlip,
} from './bankSlip';
import { detectType, onlyDigits } from './detect';
import type { BoletoInfo, ParseOptions } from './types';
import {
  isValidUtilityBarcode,
  isValidUtilityTypeableLine,
  parseUtilityBill,
  utilityBarcodeToTypeableLine,
  utilityTypeableLineToBarcode,
} from './utilityBill';

export type { Bank, BoletoInfo, BoletoType, ParseOptions, UtilitySegment } from './types';
export { mod10, mod11, mod11Utility } from './checkDigits';
export { fatorToDate, dateToFator } from './dueDate';
export { detectType, onlyDigits } from './detect';

/**
 * Returns whether a boleto's check digits are all consistent. Accepts a
 * barcode or typeable line, masked or unmasked, bank slip or utility bill.
 */
export function isValid(code: string): boolean {
  const digits = onlyDigits(code);
  switch (detectType(digits)) {
    case 'bank-slip':
      return digits.length === 44
        ? isValidBankSlipBarcode(digits)
        : isValidBankSlipTypeableLine(digits);
    case 'utility-bill':
      return digits.length === 44
        ? isValidUtilityBarcode(digits)
        : isValidUtilityTypeableLine(digits);
    default:
      return false;
  }
}

/**
 * Decodes a boleto into structured data. Accepts a barcode or typeable line,
 * masked or unmasked. Throws when the input length is not recognized.
 */
export function parse(code: string, options: ParseOptions = {}): BoletoInfo {
  const digits = onlyDigits(code);
  const type = detectType(digits);
  if (type === 'bank-slip') return parseBankSlip(digits, options);
  if (type === 'utility-bill') return parseUtilityBill(digits, options);
  throw new Error(
    `Unrecognized boleto: expected 44, 47 or 48 digits, got ${digits.length}`,
  );
}

/** Returns the 44-digit barcode for any boleto input. */
export function toBarcode(code: string): string {
  const digits = onlyDigits(code);
  if (digits.length === 44) return digits;
  switch (detectType(digits)) {
    case 'bank-slip':
      return bankSlipTypeableLineToBarcode(digits);
    case 'utility-bill':
      return utilityTypeableLineToBarcode(digits);
    default:
      throw new Error(
        `Cannot convert to barcode: unrecognized length ${digits.length}`,
      );
  }
}

/** Returns the typeable line (47 or 48 digits) for any boleto input. */
export function toTypeableLine(code: string): string {
  const digits = onlyDigits(code);
  if (digits.length === 47 || digits.length === 48) return digits;
  switch (detectType(digits)) {
    case 'bank-slip':
      return bankSlipBarcodeToTypeableLine(digits);
    case 'utility-bill':
      return utilityBarcodeToTypeableLine(digits);
    default:
      throw new Error(
        `Cannot convert to typeable line: unrecognized length ${digits.length}`,
      );
  }
}
