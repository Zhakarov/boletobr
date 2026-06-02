/** Kind of barcode-based document. */
export type BoletoType = 'bank-slip' | 'utility-bill' | 'unknown';

/** Issuing bank of a bank slip (boleto bancário). */
export interface Bank {
  /** 3-digit COMPE code. */
  code: string;
  /** Human-readable bank name, or `"Desconhecido"` when not mapped. */
  name: string;
}

/** Segment of a utility bill (boleto de arrecadação). */
export interface UtilitySegment {
  /** Single-digit segment identifier. */
  code: string;
  /** Human-readable segment name, or `"Desconhecido"` when not mapped. */
  name: string;
}

/** Structured data decoded from a boleto. */
export interface BoletoInfo {
  type: BoletoType;
  /** Whether all check digits are consistent. */
  valid: boolean;
  /** Barcode representation — always 44 digits. */
  barcode: string;
  /** Typeable line — 47 digits (bank slip) or 48 digits (utility bill). */
  typeableLine: string;
  /** Amount in BRL (e.g. `1240.2`). */
  amount: number;
  /** Amount in cents, as an integer (e.g. `124020`). Avoids float rounding. */
  amountInCents: number;
  /** Due date, or `null` when the document encodes no due date. */
  dueDate: Date | null;
  /** Present only for bank slips. */
  bank?: Bank;
  /** Present only for utility bills. */
  segment?: UtilitySegment;
}

/** Options accepted by {@link parse} and the due-date helpers. */
export interface ParseOptions {
  /**
   * Reference date used to resolve the 9000-day "fator de vencimento" cycle
   * (FEBRABAN reset of 22/02/2025, when the factor wrapped from 9999 back to
   * 1000). Defaults to the current date.
   */
  referenceDate?: Date;
}
