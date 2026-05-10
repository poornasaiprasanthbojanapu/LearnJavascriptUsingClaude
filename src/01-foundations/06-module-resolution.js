/**
 * Phase 0 — Lesson 6: node_modules and the Module Resolution Algorithm
 * Docs: https://nodejs.org/api/esm.html#resolution-algorithm-specification
 *
 * Run: node src/01-foundations/06-module-resolution.js
 */

// =============================================================================
// CONCEPT: How Node.js finds modules
// =============================================================================
//
// When you write `import something from './utils.js'`, Node.js needs to find
// the actual file. The process of finding it is called "module resolution".
//
// There are TWO kinds of imports:
//
//   1. RELATIVE imports  — start with ./ or ../
//      import { helper } from './utils.js'    ← find this exact file
//
//   2. BARE specifiers — no path prefix
//      import axios from 'axios'              ← look in node_modules
//
// SRE Analogy:
//   Relative imports = "go to the file in THIS folder" (like a relative path in bash)
//   Bare specifiers  = "look it up in the system PATH" (like running `curl` without /usr/bin/curl)

import { resolve, dirname, join } from 'node:path';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '../..');

// =============================================================================
// DEMO 1: Tracing the node_modules lookup
// =============================================================================
//
// For `import axios from 'axios'`, Node.js searches:
//   1. ./node_modules/axios/
//   2. ../node_modules/axios/
//   3. ../../node_modules/axios/
//   ... keeps going up until it reaches /
//
// This is called "node_modules hoisting" — nested packages can be "hoisted"
// to a common ancestor's node_modules to avoid duplication.
//
// npm v7+ uses a FLAT node_modules structure by default:
//   All packages land at the TOP-LEVEL node_modules/, not nested.

console.log('=== 1. Module Resolution Lookup Path ===');
const lookupPath = [
  join(projectRoot, 'src/01-foundations/node_modules'),
  join(projectRoot, 'src/node_modules'),
  join(projectRoot, 'node_modules'),
  '/node_modules',
];
lookupPath.forEach((p) => {
  const exists = existsSync(p);
  console.log(`  ${exists ? '✓' : '✗'} ${p}`);
});
// In this project, only the top-level node_modules/ exists (after npm install).
// That's where ALL packages are installed by default.

// =============================================================================
// DEMO 2: What's inside a package's folder in node_modules
// =============================================================================
//
// After `npm install`, each package has its own directory:
//   node_modules/
//   └── typescript/
//       ├── package.json    ← defines the package's "exports"/"main"/"types"
//       ├── lib/
//       │   └── typescript.js
//       └── bin/
//           └── tsc         ← executable (available as npx tsc or in scripts)
//
// Node reads the package's package.json to know:
//   - Which file to import ("exports" or "main" field)
//   - Whether it's ESM or CJS ("type" field)

console.log('\n=== 2. Package Structure in node_modules ===');
const nodeModulesPath = join(projectRoot, 'node_modules');
if (existsSync(nodeModulesPath)) {
  const packages = readdirSync(nodeModulesPath)
    .filter((name) => !name.startsWith('.'))
    .slice(0, 10);
  console.log(`First 10 packages installed:`);
  packages.forEach((p) => console.log(`  node_modules/${p}/`));
} else {
  console.log('  (run npm install first to see installed packages)');
}

// =============================================================================
// DEMO 3: The "exports" field controls what can be imported
// =============================================================================
//
// Modern packages use the "exports" field to:
//   a) Define multiple entry points
//   b) Block access to internal files
//
// Example from a hypothetical package's package.json:
//
// {
//   "exports": {
//     ".": "./dist/index.js",             ← import 'pkg'
//     "./utils": "./dist/utils.js",       ← import 'pkg/utils'
//     "./internal": null                  ← BLOCKED — cannot import this
//   }
// }
//
// Before "exports" existed, anyone could do:
//   import secret from 'some-package/src/internal/secrets.js'
// Now that's blocked by the package author.
//
// "Conditional exports" give different files to different consumers:
// {
//   "exports": {
//     ".": {
//       "import":  "./dist/esm/index.js",   ← for ESM importers
//       "require": "./dist/cjs/index.js",   ← for CJS require() callers
//       "types":   "./dist/types/index.d.ts" ← for TypeScript
//     }
//   }
// }

console.log('\n=== 3. Package "exports" Example (from our package.json) ===');
const ourPkg = JSON.parse(
  (await import('node:fs')).readFileSync(join(projectRoot, 'package.json'), 'utf8')
);
console.log('Our exports field:');
console.log(JSON.stringify(ourPkg.exports, null, 2));

// =============================================================================
// DEMO 4: import.meta — ESM metadata
// =============================================================================
//
// In ESM (our project), there's no __filename or __dirname — they were CJS-only.
// Instead, ESM provides import.meta:

console.log('\n=== 4. import.meta in ESM ===');
console.log('import.meta.url  :', import.meta.url);
// → "file:///path/to/src/01-foundations/06-module-resolution.js"

// To reconstruct __filename and __dirname:
const currentFile = fileURLToPath(import.meta.url);
const currentDir = dirname(currentFile);
console.log('Current file     :', currentFile);
console.log('Current dir      :', currentDir);

// This pattern is so common that you'll see it at the top of most ESM Node.js files.

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Missing .js extensions in ESM imports
//   WRONG: import { foo } from './utils'       ← Works in CJS, FAILS in ESM
//   RIGHT: import { foo } from './utils.js'    ← Required in ESM / NodeNext
//
//   Even though the source file is utils.ts, you import it as utils.js
//   (the compiled output). TypeScript is smart enough to resolve this.
//
// PITFALL 2: Using __dirname in an ESM file
//   ERROR: __dirname is not defined in ES module scope
//   FIX:   const __dirname = dirname(fileURLToPath(import.meta.url))
//
// PITFALL 3: Circular imports
//   A imports B, B imports A. JavaScript handles this (returns a partial module),
//   but you get undefined values at runtime. Restructure to break the cycle.
//
// PITFALL 4: Case sensitivity on Linux
//   import { Foo } from './foo.js'  ← Works on macOS, FAILS on Linux CI
//   Always match the exact casing of the file.

// =============================================================================
// TYPESCRIPT PARALLEL
// =============================================================================
//
// TypeScript adds its own resolution layer ON TOP of Node's resolution:
//
//   1. TypeScript finds the .ts source file (using the same algorithm)
//   2. At runtime, Node.js finds the compiled .js file
//
// With "moduleResolution": "NodeNext":
//   - You write:    import { foo } from './utils.js'
//   - TS checks:    src/utils.ts (exists? great)
//   - Node runs:    dist/utils.js (compiled output)
//
// The "paths" option in tsconfig.json lets you create import aliases:
//   "paths": { "@utils/*": ["src/utils/*"] }
//   → import { foo } from '@utils/helper'  (mapped to src/utils/helper.ts)
//   → At runtime, a bundler or tsx resolves these. tsc alone doesn't transform them.
