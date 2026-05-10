# Phase 0 Checkpoint

## What Was Covered

### Lesson 1 — What is Node.js? (`01-what-is-nodejs.js`)

- V8 engine, libuv, Node.js API layer
- Non-blocking I/O model with callback example
- Event loop: call stack → process.nextTick → microtasks → macrotasks
- `process` object: version, platform, arch, cwd()

### Lesson 2 — What is npm? (`02-what-is-npm.js`)

- npm as registry, CLI tool, and ecosystem
- Semantic versioning: MAJOR.MINOR.PATCH and range operators (~, ^, >=)
- `npm ci` vs `npm install` — why CI must use `npm ci`
- The `npx` command — run packages without global install
- node_modules structure and hoisting

### Lesson 3 — package.json Deep Dive (`03-package-json-deep-dive.js`)

- Identity fields: name, version, description, author, license
- `"type": "module"` — declares the project as ESM
- `"engines"` — enforces Node.js/npm version requirements
- `"main"` vs `"exports"` — legacy vs modern entry points
- Conditional exports: separate files for ESM, CJS, and TypeScript consumers
- `"scripts"` — lifecycle hooks and custom commands
- `"dependencies"` vs `"devDependencies"` — runtime vs build-time
- Inline tool config: lint-staged

### Lesson 4 — Lockfiles (`04-lockfiles-explained.md`)

- package-lock.json vs yarn.lock vs pnpm-lock.yaml
- Why lockfiles are critical for deterministic CI/CD
- integrity field: sha512 hash for tamper detection
- Rule: always commit your lockfile, never commit node_modules

### Lesson 5 — tsconfig.json Deep Dive (`05-tsconfig-deep-dive.md`)

- `target`: output ECMAScript version
- `module` + `moduleResolution`: NodeNext for modern Node.js
- `strict: true`: the non-negotiable option
- `noUncheckedIndexedAccess`, `noImplicitReturns`, `noFallthroughCasesInSwitch`
- `outDir`/`rootDir`, `declaration`, `sourceMap`, `skipLibCheck`

### Lesson 6 — Module Resolution (`06-module-resolution.js`)

- Relative vs bare specifier imports
- node_modules lookup chain (walks up directory tree)
- Package `"exports"` field: controls what can be imported, conditional exports
- `import.meta.url` — ESM replacement for `__filename`
- Reconstructing `__dirname` in ESM

### Lesson 7 — ESM vs CJS (`07-esm-vs-cjs/`)

- `import/export` (ESM) vs `require/module.exports` (CJS)
- File extension rules: `.mjs` forces ESM, `.cjs` forces CJS, `.js` follows `"type"`
- Top-level `await` — ESM only feature
- ESM can import CJS (via `createRequire`); CJS cannot natively import ESM
- TypeScript's `esModuleInterop` and module compilation

## Scaffold Created

| File                       | Purpose                                              |
| -------------------------- | ---------------------------------------------------- |
| `package.json`             | Project manifest with full scripts and dev toolchain |
| `tsconfig.json`            | Strict TypeScript config targeting ES2022/NodeNext   |
| `.prettierrc`              | Code formatting rules                                |
| `.gitignore`               | Excludes node_modules, dist, .env                    |
| `eslint.config.js`         | ESLint v9 flat config with TypeScript support        |
| `commitlint.config.js`     | Enforces Conventional Commits                        |
| `.github/workflows/ci.yml` | CI pipeline: typecheck → lint → format → test        |

## Commands Available (after `npm install`)

```bash
node src/01-foundations/01-what-is-nodejs.js     # Run Lesson 1
node src/01-foundations/02-what-is-npm.js         # Run Lesson 2
node src/01-foundations/03-package-json-deep-dive.js
node src/01-foundations/06-module-resolution.js
node src/01-foundations/07-esm-vs-cjs/compare.js
node exercises/01-foundations/exercise-01.js      # Your exercise
```

## Next Up: Phase 1 — JavaScript Fundamentals

- Variables: `var`, `let`, `const`, scoping, hoisting, temporal dead zone
- Primitive types: string, number, bigint, boolean, null, undefined, symbol
- Type coercion and `typeof`
- TypeScript: explicit typing, type inference, `unknown` vs `any` vs `never`
