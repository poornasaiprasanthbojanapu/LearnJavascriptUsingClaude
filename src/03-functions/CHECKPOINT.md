# Phase 1 — Functions Checkpoint

## Covered

- Function declarations vs expressions vs arrow functions, hoisting (`01-functions.js`)
- Default params, rest params (`...args`), spread operator (`01-functions.js`)
- First-class functions: passing, storing, returning functions (`01-functions.js`)
- Higher-order functions: map, filter, reduce (`01-functions.js`)
- TypeScript: typed params, return types, function overloads, generics intro (`01-functions.ts`)
- `this` binding: implicit, call(), apply(), bind(), arrow vs regular (`02-this-binding.js`)
- Array methods: map/filter/reduce/find/findIndex/some/every/flat/flatMap/sort (`03-arrays-objects.js`)
- Array/object destructuring, spread/rest for objects (`03-arrays-objects.js`)
- Object.keys/values/entries/assign/freeze/fromEntries (`03-arrays-objects.js`)
- TypeScript: interfaces, index signatures, utility types — Partial/Required/Pick/Omit/Record (`03-arrays-objects.ts`)

## Key rules

- Arrow functions don't have their own `this` — don't use them as object methods
- Use `const [a, b] = [b, a]` to swap variables (destructuring)
- Never mutate function arguments — create new objects/arrays
- sort() mutates the original array — spread first: `[...arr].sort(...)`

## Commands

```bash
node src/03-functions/01-functions.js
npx tsx src/03-functions/01-functions.ts
node src/03-functions/02-this-binding.js
node src/03-functions/03-arrays-objects.js
npx tsx src/03-functions/03-arrays-objects.ts
node exercises/03-functions/exercise-01.js
```

## Next: Async JavaScript (`src/04-async/`)
