/**
 * Phase 0 — Lesson 3: package.json Deep Dive
 * Docs: https://docs.npmjs.com/cli/v10/configuring-npm/package-json
 *
 * Run: node src/01-foundations/03-package-json-deep-dive.js
 *
 * This file reads our project's package.json and explains every field.
 * Think of package.json as the manifest / spec sheet for your project.
 * SRE Analogy: It's like a Dockerfile — it declares WHAT your app needs,
 * not HOW to build it step by step.
 */

import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(resolve(__dirname, '../../package.json'), 'utf8'));

console.log('=== package.json Field-by-Field Explanation ===\n');

// =============================================================================
// IDENTITY FIELDS
// =============================================================================

console.log('--- IDENTITY ---');
console.log('"name":', pkg.name);
// Rules: lowercase, no spaces, URL-safe characters only.
// Scoped packages use @org/name format, e.g. "@actions/core"
// This becomes the package name on npmjs.com if you publish.

console.log('"version":', pkg.version);
// Must follow semver: MAJOR.MINOR.PATCH
// Start at 0.1.0 for pre-production, 1.0.0 when stable and public.

console.log('"description":', pkg.description);
// Used by `npm search` and shown on npmjs.com. One sentence.

console.log('"author":', pkg.author);
// Can be a string "Name <email>" or object { name, email, url }

console.log('"license":', pkg.license);
// SPDX license identifier. "MIT" is common for open source.
// "UNLICENSED" for private/proprietary packages.

// =============================================================================
// MODULE SYSTEM FIELD
// =============================================================================

console.log('\n--- MODULE SYSTEM ---');
console.log('"type":', pkg.type);
// "module"      → All .js files in this package are ESM (import/export)
// "commonjs"    → All .js files are CJS (require/module.exports) — the old default
// Not set       → Defaults to "commonjs" for backwards compatibility
//
// To mix: use .mjs for ESM files and .cjs for CJS files explicitly.
// This project uses "module" (ESM) — the modern standard.

// =============================================================================
// ENGINE REQUIREMENTS
// =============================================================================

console.log('\n--- ENGINE REQUIREMENTS ---');
console.log('"engines":', JSON.stringify(pkg.engines));
// Declares the minimum Node.js and npm versions required.
// npm will WARN (not error) if the user's version doesn't match.
// To make it an error: set "engine-strict=true" in .npmrc
//
// SRE Use: In CI/CD, pair this with actions/setup-node to enforce it:
//   with:
//     node-version-file: '.nvmrc'   ← or read from engines field

// =============================================================================
// ENTRY POINTS
// =============================================================================

console.log('\n--- ENTRY POINTS ---');
console.log('"main":', pkg.main);
// Legacy CJS entry point. Used when someone does require('your-package').
// Still needed for tooling that doesn't understand "exports".

console.log('"exports":', JSON.stringify(pkg.exports, null, 2));
// Modern entry point map. Takes precedence over "main" in Node 12+.
// Allows different files for ESM vs CJS consumers:
//   "import"  → used when someone does: import foo from 'your-package'
//   "require" → used when someone does: const foo = require('your-package')
//   "types"   → used by TypeScript to find type definitions
//
// Also enables SUBPATH exports:
//   "exports": { "./utils": "./dist/utils.js" }
//   → Allows: import { foo } from 'your-package/utils'
//   → Blocks:  import { bar } from 'your-package/internals' (not exported)

// =============================================================================
// SCRIPTS
// =============================================================================

console.log('\n--- SCRIPTS ---');
Object.entries(pkg.scripts ?? {}).forEach(([name, cmd]) => {
  console.log(`  npm run ${name.padEnd(18)} → ${cmd}`);
});
// Scripts are shell commands run in a Node.js context where node_modules/.bin
// is automatically added to PATH. This means:
//   "build": "tsup ..."   runs the LOCAL tsup from node_modules/.bin/tsup
//   — you do NOT need to install tsup globally.
//
// Lifecycle scripts run automatically at specific times:
//   "prepare"   → runs on `npm install` and before `npm publish`
//   "pretest"   → runs before `npm test`
//   "postbuild" → runs after `npm run build`
//
// Our "prepare": "husky" sets up git hooks every time someone installs deps.

// =============================================================================
// DEPENDENCIES
// =============================================================================

console.log('\n--- DEPENDENCIES ---');
console.log('dependencies    :', Object.keys(pkg.dependencies ?? {}).length, 'packages');
console.log('devDependencies :', Object.keys(pkg.devDependencies ?? {}).length, 'packages');
//
// "dependencies"    — Packages needed at RUNTIME (your app needs them to run)
//   e.g., express, axios, lodash
//
// "devDependencies" — Packages needed only during DEVELOPMENT/CI
//   e.g., typescript, eslint, vitest, prettier
//   These are NOT installed when you run: npm install --omit=dev
//   (which is what you do in Docker production images)
//
// "peerDependencies" — For LIBRARY authors only. Tells the consumer's project
//   "you need to have React >=18 installed alongside this package".
//   e.g., eslint plugins list eslint as a peerDependency
//
// "optionalDependencies" — Install if possible, skip if not (OS-specific).
//   Rarely used in DevOps contexts.

// =============================================================================
// LINT-STAGED CONFIGURATION (inline config pattern)
// =============================================================================

console.log('\n--- LINT-STAGED (inline config) ---');
console.log(JSON.stringify(pkg['lint-staged'], null, 2));
// Many tools allow their config inline in package.json instead of a separate file.
// This "lint-staged" block tells lint-staged which commands to run on
// which file patterns before each commit (via husky pre-commit hook).
//
// Other tools that support inline config:
//   "jest", "eslintConfig", "prettier", "babel", "browserslist"

// =============================================================================
// OTHER USEFUL FIELDS (not in our package.json but good to know)
// =============================================================================

console.log('\n--- OTHER FIELDS (reference) ---');
const otherFields = [
  ['"bin"', 'Define CLI commands: { "mytool": "./dist/cli.js" }'],
  ['"files"', 'Allowlist for npm publish — only these files go to registry'],
  ['"private"', '"true" prevents accidental npm publish'],
  ['"workspaces"', 'Monorepo support — ["packages/*"]'],
  ['"repository"', 'Link to source repo — shown on npmjs.com'],
  ['"homepage"', 'Project URL'],
  ['"bugs"', 'Issue tracker URL'],
  ['"keywords"', 'Array of search terms for npm registry'],
];
otherFields.forEach(([field, desc]) => {
  console.log(`  ${field.padEnd(20)} → ${desc}`);
});

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Putting runtime packages in devDependencies
//   If your app NEEDS axios to run, it must be in "dependencies" not "devDependencies".
//   In production Docker images, devDependencies are stripped out.
//
// PITFALL 2: Not setting "private": true for internal apps
//   Without it, someone could accidentally run `npm publish` and expose your code.
//
// PITFALL 3: Over-relying on lifecycle scripts
//   "prepare" runs on every `npm install`. Don't put slow build steps there.
//
// PITFALL 4: Using "main" without "exports" in modern packages
//   "exports" supersedes "main" in Node 12+. If you define "exports",
//   only those paths are accessible — everything else is blocked.

// =============================================================================
// TYPESCRIPT PARALLEL
// =============================================================================
//
// package.json itself doesn't change for TypeScript projects.
// The only additions:
//   1. Add TypeScript and type packages to devDependencies:
//        "typescript": "^5.x",
//        "@types/node": "^20.x"   (for Node.js built-in types)
//   2. Add "types" or "typings" field pointing to your .d.ts entry:
//        "types": "./dist/index.d.ts"
//   3. Add it to "exports" under the "types" condition (as we already do)
