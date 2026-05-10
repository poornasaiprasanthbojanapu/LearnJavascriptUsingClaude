# Phase 1 — Async Checkpoint

## Covered

- Callbacks: error-first pattern, callback hell, named functions as mitigation (`01-callbacks.js`)
- Promises: states, .then/.catch/.finally chaining, `.all`, `.allSettled`, `.race`, `.any` (`02-promises.js`)
- async/await: sequential vs parallel, try/catch, retry pattern, `for await...of` (`03-async-await.js`)
- Error handling: try/catch/finally, custom error classes, Result pattern, process error events (`04-error-handling.js`)
- TypeScript: typed errors, `unknown` in catch blocks, typed custom errors, `never` for exhaustive handling (`04-error-handling.ts`)

## Key rules

- Use `npm ci` (not `npm install`) in CI — it never modifies the lockfile
- Use `Promise.allSettled` for dashboards (want all results even if some fail)
- Use `Promise.all` for must-succeed operations (fail-fast)
- `await` in `forEach` does NOT work — use `for...of` or `Promise.all(arr.map(...))`
- In TypeScript, caught errors are `unknown` — always narrow with `instanceof Error`

## Commands

```bash
node src/04-async/01-callbacks.js
node src/04-async/02-promises.js
node src/04-async/03-async-await.js
node src/04-async/04-error-handling.js
npx tsx src/04-async/04-error-handling.ts
node exercises/04-async/exercise-01.js
```

## Next: Classes (`src/05-classes/`)
