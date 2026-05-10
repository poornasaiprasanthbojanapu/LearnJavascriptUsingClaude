# Phase 1 — Types Checkpoint

## Covered

- `var`/`let`/`const` — scoping, hoisting, TDZ (`01-variables.js/ts`)
- All 7 primitives: string, number, bigint, boolean, null, undefined, symbol (`02-primitives.js`)
- Type coercion, `typeof`, truthy/falsy (`02-primitives.js`)
- TypeScript: `unknown` vs `any` vs `never`, type narrowing, type guards (`02-primitives.ts`)
- Operators: `??`, `?.`, `&&=`, `||=`, `??=`, `===` vs `==` (`03-operators.js`)
- Control flow: `if/else`, `switch`, ternary, `for...of`, `for...in`, `while` (`03-operators.js`)
- TypeScript narrowing: discriminated unions, custom type guards (`03-operators.ts`)

## Key rules

- Always use `const` by default, `let` when reassignment needed, never `var`
- Always use `===` (never `==`)
- Use `??` for null/undefined defaults (not `||` which replaces `0` and `''`)
- In TypeScript: use `unknown` over `any` — it forces you to narrow before using

## Commands

```bash
node src/02-types/01-variables.js
node src/02-types/02-primitives.js
npx tsx src/02-types/02-primitives.ts
node src/02-types/03-operators.js
npx tsx src/02-types/03-operators.ts
node exercises/02-types/exercise-01.js
```

## Next: Functions, Arrays & Objects (`src/03-functions/`)
