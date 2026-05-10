/**
 * Phase 0 — Lesson 7: ESModules vs CommonJS
 * Docs: https://nodejs.org/api/esm.html
 *
 * Run: node src/01-foundations/07-esm-vs-cjs/compare.js
 */

// =============================================================================
// CONCEPT: Two module systems in Node.js
// =============================================================================
//
// JavaScript originally had NO module system — everything was global.
// Node.js invented CommonJS (CJS) in 2009 to share code between files.
// The language then got official ES Modules (ESM) in ES2015 (ES6).
//
// In 2025: ESM is the standard. CJS is legacy but still everywhere.
//
// SRE/DevOps Analogy:
//   CJS = systemd unit files (old standard, every Linux server uses them)
//   ESM = Docker containers (modern standard, where new work goes)
//   You'll work with both, but write new code in ESM.

// =============================================================================
// IMPORTING: ESM vs CJS syntax
// =============================================================================

// ESM (this file, since package.json has "type": "module"):
import square, { add, multiply, PI } from './esm-math.js';

// CJS (loaded INTO an ESM file using createRequire):
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const cjsMath = require('./cjs-math.cjs');

console.log('=== ESM Imports ===');
console.log('add(2, 3)      =', add(2, 3));
console.log('multiply(4, 5) =', multiply(4, 5));
console.log('PI             =', PI);
console.log('square(7)      =', square(7)); // default export

console.log('\n=== CJS Imports (via createRequire) ===');
console.log('add(2, 3)      =', cjsMath.add(2, 3));
console.log('multiply(4, 5) =', cjsMath.multiply(4, 5));
console.log('PI             =', cjsMath.PI);
console.log('square(7)      =', cjsMath.default(7));

// =============================================================================
// SIDE-BY-SIDE COMPARISON
// =============================================================================

console.log('\n=== Syntax Comparison ===');

const comparison = `
FEATURE              │ ESM (Modern)                    │ CJS (Legacy)
─────────────────────┼─────────────────────────────────┼─────────────────────────────
Import               │ import x from './file.js'       │ const x = require('./file')
Named import         │ import { foo } from './file.js' │ const { foo } = require('./file')
Export               │ export function foo() {}        │ module.exports = { foo }
Default export       │ export default function() {}    │ module.exports = function() {}
Dynamic import       │ await import('./file.js')       │ require('./file')  ← always sync
Current file path    │ import.meta.url                 │ __filename
Current directory    │ dirname(fileURLToPath(...))      │ __dirname
Async at top-level   │ Yes — top-level await           │ No — must wrap in async fn
Loading behavior     │ Static (analyzed at parse time) │ Dynamic (runs at execution time)
Circular deps        │ Live bindings (safer)           │ Partial object (can cause bugs)
`;

console.log(comparison);

// =============================================================================
// WHEN TO USE WHICH
// =============================================================================
//
// Use ESM when:
//   - Starting a NEW project (always)
//   - Writing GitHub Actions (they support ESM)
//   - Writing TypeScript (TypeScript compiles to ESM naturally)
//   - The package you're writing will be consumed by others
//
// You'll encounter CJS when:
//   - Working with older Node.js packages that haven't migrated
//   - Reading legacy codebases
//   - Some config files (jest.config.js, webpack.config.js in older setups)
//
// KEY RULE: ESM can import CJS (via createRequire or esModuleInterop).
//           CJS CANNOT natively import ESM (use dynamic import() workaround).

// =============================================================================
// TOP-LEVEL AWAIT — ESM exclusive feature
// =============================================================================
//
// In ESM, you can use await at the top level of a module (outside async fn).
// This is NOT possible in CJS.

const response = await Promise.resolve({ status: 200, message: 'ESM top-level await works!' });
console.log('\n=== Top-level await (ESM only) ===');
console.log(response.message);

// In CJS you'd need:
//   (async () => {
//     const response = await Promise.resolve(...);
//     console.log(response.message);
//   })();

// =============================================================================
// PACKAGE.JSON "type" FIELD — How Node.js decides ESM vs CJS
// =============================================================================
//
// Node.js determines module format by:
//
//   1. File extension:
//      .mjs → ALWAYS ESM
//      .cjs → ALWAYS CJS
//      .js  → depends on nearest package.json "type" field
//
//   2. package.json "type" field:
//      "type": "module"   → .js files are ESM
//      "type": "commonjs" → .js files are CJS  (default if not set)
//      not set            → .js files are CJS  (for backwards compatibility)
//
// This project has "type": "module", so all .js files here are ESM.
// The cjs-math.cjs uses .cjs extension to opt OUT of ESM explicitly.

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: require() in an ESM file
//   ERROR: require is not defined in ES module scope
//   FIX:   Use createRequire(import.meta.url) — as shown above
//          Or just: await import('./module.cjs')
//
// PITFALL 2: Missing .js extension
//   import { foo } from './utils'      ← Works in CJS, FAILS in ESM
//   import { foo } from './utils.js'   ← Required in ESM
//
// PITFALL 3: JSON imports without assertion (Node 22+)
//   import data from './data.json' with { type: 'json' }
//   Earlier Node versions needed: --experimental-json-modules flag
//
// PITFALL 4: Dynamic require() in CJS
//   CJS require() is synchronous and blocking. Inside a loop or tight path,
//   it can cause performance issues. Prefer static imports at file top.

// =============================================================================
// TYPESCRIPT PARALLEL
// =============================================================================
//
// TypeScript uses the same import/export syntax as ESM. When you write:
//
//   import { foo } from './utils.js'
//
// TypeScript checks the .ts file at compile time, but emits the .js import
// in the output — exactly matching what Node.js expects at runtime.
//
// TypeScript config that controls this:
//   "module": "NodeNext"       → emit ESM with .js extensions required
//   "module": "CommonJS"       → emit CJS with require()
//   "esModuleInterop": true    → allows `import os from 'node:os'` for CJS modules
//
// TypeScript-specific imports you'll see:
//   import type { Foo } from './foo.js'   ← type-only import, stripped at compile time
//   export type { Bar }                   ← type-only export
