# boletobr

[![npm version](https://img.shields.io/npm/v/boletobr.svg)](https://www.npmjs.com/package/boletobr)
[![CI](https://github.com/your-username/boletobr/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/boletobr/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/boletobr.svg)](./LICENSE)
[![types](https://img.shields.io/npm/types/boletobr.svg)](./dist/index.d.ts)

Parse, validate, and convert Brazilian **boletos** — both bank slips (_boleto
bancário_) and utility bills (_arrecadação_: water, power, taxes, etc.).

- 🧮 **Validate** the check digits of a barcode or typeable line
- 🔎 **Parse** bank, amount, due date, and segment
- 🔁 **Convert** between the 44-digit barcode and the 47/48-digit typeable line
- 🧾 Handles **both** bank slips and utility bills (`8...`)
- 📦 **Zero dependencies**, fully typed, ESM + CJS
- 🇧🇷 Implements the FEBRABAN spec, including the **2025 "fator de vencimento" reset**

## Install

```bash
npm install boletobr
```

## Quick start

```ts
import { parse, isValid, toBarcode, toTypeableLine } from 'boletobr';

isValid('23790.44809 56168.623793 36011.058009 7 40430000124020'); // true

const boleto = parse('23790.44809 56168.623793 36011.058009 7 40430000124020');
// {
//   type: 'bank-slip',
//   valid: true,
//   barcode: '23797404300001240200448056168623793601105800',
//   typeableLine: '23790448095616862379336011058009740430000124020',
//   amount: 1240.2,
//   amountInCents: 124020,
//   dueDate: 2008-11-01T00:00:00.000Z,
//   bank: { code: '237', name: 'Bradesco' },
// }

toBarcode('23790448095616862379336011058009740430000124020');
// '23797404300001240200448056168623793601105800'

toTypeableLine('23797404300001240200448056168623793601105800');
// '23790448095616862379336011058009740430000124020'
```

Utility bills work the same way:

```ts
const bill = parse('89610000000599800010110533320100626000015744');
// {
//   type: 'utility-bill',
//   valid: true,
//   amount: 59.98,
//   segment: { code: '9', name: 'Uso exclusivo do banco' },
//   dueDate: null,
//   ...
// }
```

> Inputs may be masked or unmasked — spaces, dots, and other separators are
> stripped automatically.

## API

| Function | Description |
| --- | --- |
| `parse(code, options?)` | Decodes a boleto into a `BoletoInfo`. Throws only when the length is unrecognized (a wrong check digit yields `valid: false`). |
| `isValid(code)` | `true` when every check digit is consistent. |
| `detectType(code)` | `'bank-slip' \| 'utility-bill' \| 'unknown'`. |
| `toBarcode(code)` | Returns the 44-digit barcode. |
| `toTypeableLine(code)` | Returns the 47/48-digit typeable line. |
| `fatorToDate(factor, options?)` / `dateToFator(date)` | Convert the _fator de vencimento_ to/from a `Date`. |
| `mod10`, `mod11`, `mod11Utility` | Low-level FEBRABAN check-digit helpers. |

`ParseOptions.referenceDate` (defaults to now) disambiguates the _fator de
vencimento_ cycle — see below.

## Anatomy of a barcode (44 digits)

**Bank slip:**

| Position | Field |
| --- | --- |
| 1–3 | Bank code (`237` = Bradesco, `341` = Itaú, `001` = BB…) |
| 4 | Currency (`9` = BRL) |
| 5 | General check digit (módulo 11) |
| 6–9 | Due-date factor (_fator de vencimento_) |
| 10–19 | Amount, in cents |
| 20–44 | Free field (bank-defined) |

**Utility bill** (starts with `8`): product, segment, value identifier (which
selects módulo 10 or 11), general check digit, amount, and a free field.

### The 2025 factor reset

The _fator de vencimento_ counts days since 07/10/1997 and ran from 1000 to
9999, then **wrapped back to 1000 on 22/02/2025** (FEBRABAN). A given factor
therefore maps to two dates ~24.6 years apart; `fatorToDate` resolves the
correct one relative to `referenceDate` (default: now).

## Scope

`boletobr` **reads** boletos. It does **not** generate a payable boleto
(_nosso número_, carteira, and bank registration are bank-specific) — that is
intentionally out of scope.

**Roadmap:** rendering the barcode as SVG/PNG (Interleaved 2 of 5).

## Development

```bash
npm install
npm test          # vitest
npm run typecheck # tsc --noEmit
npm run build     # tsup -> dist (ESM + CJS + .d.ts)
```

## License

[MIT](./LICENSE)
