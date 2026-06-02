import { describe, expect, it } from 'vitest';
import { mod10, mod11, mod11Utility } from '../src/checkDigits';

describe('mod10', () => {
  it('computes the check digit for bank-slip fields (verified)', () => {
    expect(mod10('237904480')).toBe(9);
    expect(mod10('5616862379')).toBe(3);
    expect(mod10('3601105800')).toBe(9);
  });

  it('computes the check digit for utility-bill blocks (verified)', () => {
    expect(mod10('89610000000')).toBe(0);
    expect(mod10('59980001011')).toBe(9);
    expect(mod10('05333201006')).toBe(4);
    expect(mod10('26000015744')).toBe(6);
  });
});

describe('mod11', () => {
  it('computes the bank-slip general check digit (verified)', () => {
    expect(mod11('2379404300001240200448056168623793601105800')).toBe(7);
  });

  it('maps results of 0/10/11 to 1 (FEBRABAN rule)', () => {
    expect(mod11('0')).toBe(1); // weighted sum 0 -> dv 11 -> 1
    expect(mod11('6')).toBe(1); // weighted sum 12 -> dv 10 -> 1
  });
});

describe('mod11Utility', () => {
  it('maps results of 10/11 to 0', () => {
    expect(mod11Utility('0')).toBe(0); // dv 11 -> 0
    expect(mod11Utility('6')).toBe(0); // dv 10 -> 0
  });

  it('agrees with mod11 on the non-edge case', () => {
    expect(mod11Utility('1')).toBe(9);
    expect(mod11('1')).toBe(9);
  });
});
