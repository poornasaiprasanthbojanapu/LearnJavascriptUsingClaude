/**
 * Phase 0 — Lesson 2: What is npm?
 * Docs: https://docs.npmjs.com/
 *
 * Run: node src/01-foundations/02-what-is-npm.js
 */

// =============================================================================
// CONCEPT: What is npm?
// =============================================================================
//
// npm = Node Package Manager (also the world's largest software registry).
//
// Three things "npm" refers to:
//   1. The REGISTRY  — npmjs.com hosts 2M+ packages (libraries)
//   2. The CLI tool  — `npm install`, `npm run`, `npm publish`...
//   3. The package.json ecosystem — defines what your project needs
//
// SRE/DevOps Analogy:
//   npm is like an APT or Homebrew for JavaScript:
//     apt install curl         →  npm install axios
//     apt-get upgrade          →  npm update
//     dpkg --list              →  npm list
//   But it also handles running tasks (like a Makefile):
//     make build               →  npm run build
//     make test                →  npm test

import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// =============================================================================
// DEMO 1: Reading package.json programmatically (common in DevOps scripts)
// =============================================================================

const pkgPath = resolve(__dirname, '../../package.json');
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));

console.log('=== 1. Reading package.json ===');
console.log('Name           :', pkg.name);
console.log('Version        :', pkg.version);
console.log('Node required  :', pkg.engines?.node ?? 'not specified');
console.log('Scripts        :', Object.keys(pkg.scripts ?? {}));
console.log('Dev deps count :', Object.keys(pkg.devDependencies ?? {}).length);

// =============================================================================
// DEMO 2: Semantic Versioning (semver) — critical for CI/CD stability
// =============================================================================
//
// Every npm package version follows: MAJOR.MINOR.PATCH
//
//   MAJOR — Breaking changes (old code may break)
//   MINOR — New features, backwards compatible
//   PATCH — Bug fixes, backwards compatible
//
// In package.json, version RANGES define what to allow:
//
//   "typescript": "5.5.3"    → Exact version only. Safest for CI/CD.
//   "typescript": "~5.5.3"   → Patch updates only: 5.5.3, 5.5.4, 5.5.9...
//   "typescript": "^5.5.3"   → Minor updates:  5.5.3, 5.6.0, 5.9.0... (NOT 6.0.0)
//   "typescript": "*"         → Any version. NEVER use in production.
//   "typescript": ">=5.0.0"   → Anything 5.0.0 or higher
//
// SRE Rule: In CI/CD, use EXACT versions or tight ranges.
//   A surprise MAJOR update at 3am can break your pipeline.
//   This is why lockfiles (package-lock.json) exist — covered in Lesson 4.

console.log('\n=== 2. Semver Examples ===');
const versionExamples = [
  { range: '5.5.3', meaning: 'Exact: only 5.5.3' },
  { range: '~5.5.3', meaning: 'Patch: 5.5.3 to <5.6.0' },
  { range: '^5.5.3', meaning: 'Minor: 5.5.3 to <6.0.0' },
  { range: '>=5.0.0', meaning: 'Minimum: 5.0.0 and above' },
];
versionExamples.forEach(({ range, meaning }) => {
  console.log(`  ${range.padEnd(12)} → ${meaning}`);
});

// =============================================================================
// DEMO 3: Common npm CLI commands (reference)
// =============================================================================
//
// INSTALLATION
//   npm install                    Install all deps from package.json
//   npm install axios              Add axios to dependencies
//   npm install typescript --save-dev   Add to devDependencies
//   npm ci                         Clean install from lockfile (USE IN CI/CD)
//
// NOTE on npm ci vs npm install in CI:
//   npm install  — may update package-lock.json, slower, flexible
//   npm ci       — NEVER changes lockfile, faster, deterministic = USE IN CI
//
// RUNNING SCRIPTS
//   npm run build                  Run the "build" script from package.json
//   npm test                       Shorthand for "npm run test"
//   npm start                      Shorthand for "npm run start"
//
// PACKAGE INFO
//   npm list                       Show installed packages (tree)
//   npm outdated                   Show packages that have updates available
//   npm audit                      Check for security vulnerabilities
//   npm audit fix                  Auto-fix vulnerabilities where possible
//
// PUBLISHING (for creating packages)
//   npm login
//   npm publish
//
// NPX — Run a package without installing it globally
//   npx tsx src/index.ts           Run tsx once without global install
//   npx create-react-app myapp     Scaffold a project with a one-time runner

console.log('\n=== 3. Key npm Commands ===');
const commands = [
  ['npm install', 'Install all deps from package.json'],
  ['npm ci', 'Clean install for CI — never modifies lockfile'],
  ['npm run <script>', 'Run a script from package.json'],
  ['npm audit', 'Check for security vulnerabilities'],
  ['npm outdated', 'Show packages with available updates'],
  ['npx <pkg>', 'Run a package without installing globally'],
];
commands.forEach(([cmd, desc]) => {
  console.log(`  ${cmd.padEnd(22)} → ${desc}`);
});

// =============================================================================
// DEMO 4: The node_modules directory
// =============================================================================
//
// When you run `npm install`, packages are downloaded into node_modules/.
//
// RULES:
//   - NEVER commit node_modules to git (it's in .gitignore)
//   - node_modules can be >100MB for complex projects
//   - It is fully reproducible from package-lock.json via `npm ci`
//
// SRE Analogy:
//   node_modules is like a build artifact — you don't commit compiled
//   binaries to git either. You store the recipe (package.json +
//   package-lock.json) and regenerate it on every CI run.
//
// Resolution algorithm (simplified):
//   require('axios')  →  look in ./node_modules/axios
//                     →  if not found, look in ../node_modules/axios
//                     →  keep going up until root
//   This is called "node_modules hoisting" — most packages end up flat
//   at the top level to avoid duplication.

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Using npm install instead of npm ci in CI/CD
//   npm install can change the lockfile. npm ci guarantees reproducibility.
//
// PITFALL 2: Installing devDependencies in production
//   Use `npm install --omit=dev` in Docker production images.
//   devDependencies (linters, test runners) waste space in prod containers.
//
// PITFALL 3: Committing node_modules
//   Never do this. Use package-lock.json + npm ci to reproduce the exact tree.
//
// PITFALL 4: Using ^ (caret) for critical deps in CI without a lockfile
//   Without a lockfile, ^ allows any minor update. A new release overnight
//   can change your build behavior. Always commit your lockfile.

// =============================================================================
// TYPESCRIPT PARALLEL
// =============================================================================
//
// npm handles TypeScript via two concepts:
//
// 1. @types/ packages — Type definitions for JavaScript libraries:
//      npm install --save-dev @types/node
//      This gives TypeScript types for Node.js APIs (fs, path, os, etc.)
//
// 2. TypeScript-native packages — many modern packages ship their own types:
//      npm install typescript-eslint   ← already has built-in types, no @types needed
//
// In tsconfig.json, "typeRoots" controls where TypeScript looks for types.
// By default it checks node_modules/@types/ automatically.

// =============================================================================
// PRACTICE EXERCISE
// =============================================================================
//
// EXERCISE: Package.json analysis
//
// Open this project's package.json and answer:
//   1. What does "type": "module" mean? (Hint: ESM vs CJS, covered in Lesson 7)
//   2. Which packages are devDependencies vs dependencies? Why the split?
//   3. What does "npm run typecheck" actually run?
//   4. What does "engines" tell npm?
//
// Bonus: Run `npm outdated` (after npm install) to see if any packages
// have newer versions available.
