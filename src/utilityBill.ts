import { mod10, mod11Utility } from './checkDigits';
import type { BoletoInfo, ParseOptions, UtilitySegment } from './types';

const SEGMENTS: Record<string, string> = {
  '1': 'Prefeituras',
  '2': 'Saneamento',
  '3': 'Energia elétrica e gás',
  '4': 'Telecomunicações',
  '5': 'Órgãos governamentais',
  '6': 'Carnês e demais (empresas com CNPJ)',
  '7': 'Multas de trânsito (Detran)',
  '9': 'Uso exclusivo do banco',
};

function getSegment(code: string): UtilitySegment {
  return { code, name: SEGMENTS[code] ?? 'Desconhecido' };
}

/**
 * Selects the check-digit algorithm from the value identifier (3rd digit):
 * `6`/`7` use módulo 10, `8`/`9` use módulo 11.
 */
function checkDigitFor(valueIdentifier: string): (block: string) => number {
  return valueIdentifier === '6' || valueIdentifier === '7' ? mod10 : mod11Utility;
}

/** Converts a 44-digit utility-bill barcode into its 48-digit typeable line. */
export function utilityBarcodeToTypeableLine(barcode: string): string {
  const checkDigit = checkDigitFor(barcode[2]);
  const blocks = [
    barcode.slice(0, 11),
    barcode.slice(11, 22),
    barcode.slice(22, 33),
    barcode.slice(33, 44),
  ];
  return blocks.map((block) => `${block}${checkDigit(block)}`).join('');
}

/** Converts a 48-digit utility-bill typeable line into its 44-digit barcode. */
export function utilityTypeableLineToBarcode(line: string): string {
  return (
    line.slice(0, 11) + line.slice(12, 23) + line.slice(24, 35) + line.slice(36, 47)
  );
}

/** Validates the general check digit of a 44-digit utility-bill barcode. */
export function isValidUtilityBarcode(barcode: string): boolean {
  if (barcode.length !== 44 || !/^\d+$/.test(barcode) || barcode[0] !== '8') return false;
  const checkDigit = checkDigitFor(barcode[2]);
  const generalCheckDigit = Number(barcode.slice(3, 4));
  const base = barcode.slice(0, 3) + barcode.slice(4);
  return checkDigit(base) === generalCheckDigit;
}

/** Validates the four block check digits and the general one. */
export function isValidUtilityTypeableLine(line: string): boolean {
  if (line.length !== 48 || !/^\d+$/.test(line) || line[0] !== '8') return false;
  const checkDigit = checkDigitFor(line[2]);
  const blocks: Array<[string, number]> = [
    [line.slice(0, 11), Number(line.slice(11, 12))],
    [line.slice(12, 23), Number(line.slice(23, 24))],
    [line.slice(24, 35), Number(line.slice(35, 36))],
    [line.slice(36, 47), Number(line.slice(47, 48))],
  ];
  for (const [data, expected] of blocks) {
    if (checkDigit(data) !== expected) return false;
  }
  return isValidUtilityBarcode(utilityTypeableLineToBarcode(line));
}

/** Parses a utility bill from its 44-digit barcode or 48-digit typeable line. */
export function parseUtilityBill(digits: string, _options: ParseOptions = {}): BoletoInfo {
  let barcode: string;
  let typeableLine: string;
  let valid: boolean;

  if (digits.length === 48) {
    typeableLine = digits;
    barcode = utilityTypeableLineToBarcode(digits);
    valid = isValidUtilityTypeableLine(digits);
  } else if (digits.length === 44) {
    barcode = digits;
    typeableLine = utilityBarcodeToTypeableLine(digits);
    valid = isValidUtilityBarcode(digits);
  } else {
    throw new Error(
      `Invalid utility bill: expected 44 or 48 digits, got ${digits.length}`,
    );
  }

  const amountInCents = Number(barcode.slice(4, 15));

  return {
    type: 'utility-bill',
    valid,
    barcode,
    typeableLine,
    amount: amountInCents / 100,
    amountInCents,
    // Utility bills do not encode the due date in a standardized position.
    dueDate: null,
    segment: getSegment(barcode[1]),
  };
}
