import type { BoletoType } from './types';

/** Strips every non-digit character (spaces, dots, line breaks, masks). */
export function onlyDigits(code: string): string {
  return code.replace(/\D/g, '');
}

/**
 * Identifies the kind of document from its raw digits.
 *
 * A 44-digit code starting with `8` is a utility bill; any other 44-digit code
 * is a bank slip. Typeable lines are distinguished by length: 47 (bank slip)
 * or 48 (utility bill).
 */
export function detectType(code: string): BoletoType {
  const digits = onlyDigits(code);
  switch (digits.length) {
    case 44:
      return digits[0] === '8' ? 'utility-bill' : 'bank-slip';
    case 47:
      return 'bank-slip';
    case 48:
      return 'utility-bill';
    default:
      return 'unknown';
  }
}
