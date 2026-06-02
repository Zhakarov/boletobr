/**
 * Módulo 10 (FEBRABAN). Used for the three fields of a bank-slip typeable line
 * and for utility bills whose value identifier is `6` or `7`.
 *
 * Each digit, from right to left, is multiplied by an alternating `2, 1`
 * weight; products greater than 9 have their digits summed.
 */
export function mod10(block: string): number {
  let sum = 0;
  let multiplier = 2;
  for (let i = block.length - 1; i >= 0; i--) {
    let product = Number(block[i]) * multiplier;
    if (product > 9) product = Math.floor(product / 10) + (product % 10);
    sum += product;
    multiplier = multiplier === 2 ? 1 : 2;
  }
  const remainder = sum % 10;
  return remainder === 0 ? 0 : 10 - remainder;
}

/** Weighted sum for módulo 11, with weights 2..9 cycling from right to left. */
function mod11WeightedSum(block: string): number {
  let sum = 0;
  let weight = 2;
  for (let i = block.length - 1; i >= 0; i--) {
    sum += Number(block[i]) * weight;
    weight = weight === 9 ? 2 : weight + 1;
  }
  return sum;
}

/**
 * Módulo 11 for the bank-slip general check digit.
 * A result of 0, 10 or 11 maps to 1 (FEBRABAN rule).
 */
export function mod11(block: string): number {
  const dv = 11 - (mod11WeightedSum(block) % 11);
  return dv === 0 || dv > 9 ? 1 : dv;
}

/**
 * Módulo 11 for utility bills (value identifier `8` or `9`).
 * A result of 10 or 11 maps to 0.
 */
export function mod11Utility(block: string): number {
  const dv = 11 - (mod11WeightedSum(block) % 11);
  return dv > 9 ? 0 : dv;
}
