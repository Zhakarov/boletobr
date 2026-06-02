import { describe, expect, it } from 'vitest';
import { dateToFator, fatorToDate } from '../src/dueDate';
import { BANK_SLIP } from './fixtures';

describe('fatorToDate', () => {
  it('resolves the verified bank-slip factor to its due date', () => {
    const date = fatorToDate(BANK_SLIP.factor, {
      referenceDate: BANK_SLIP.referenceDate,
    });
    expect(date).not.toBeNull();
    expect(date!.getUTCFullYear()).toBe(BANK_SLIP.dueDate.year);
    expect(date!.getUTCMonth()).toBe(BANK_SLIP.dueDate.month);
    expect(date!.getUTCDate()).toBe(BANK_SLIP.dueDate.day);
  });

  it('returns null for factor 0 (no due date)', () => {
    expect(fatorToDate(0)).toBeNull();
  });

  it('picks the post-reset cycle for a recent reference date', () => {
    // Factor 1000 maps to 2000-07-03 (cycle 0) or 2025-02-22 (cycle 1).
    const date = fatorToDate(1000, { referenceDate: new Date('2026-01-01Z') });
    expect(date!.getUTCFullYear()).toBe(2025);
  });
});

describe('dateToFator', () => {
  it('is the inverse of the verified factor', () => {
    expect(dateToFator(new Date('2008-11-01T00:00:00Z'))).toBe(BANK_SLIP.factor);
  });
});
