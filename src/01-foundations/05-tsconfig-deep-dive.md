# Phase 0 — Lesson 5: tsconfig.json Deep Dive

Docs: https://www.typescriptlang.org/tsconfig

The `tsconfig.json` file is the control center for the TypeScript compiler (`tsc`). Every option you set changes how strictly TypeScript checks your code and how it outputs JavaScript.

Open `tsconfig.json` at the root of this project and follow along.

---

## compilerOptions

### `target` — What JavaScript version to output

```json
"target": "ES2022"
```

TypeScript compiles your modern JS/TS down to a specific ECMAScript version.

| Target   | Use when                                                                 |
| -------- | ------------------------------------------------------------------------ |
| `ES5`    | You need IE11 support (rare in 2025)                                     |
| `ES2017` | Node.js 8+                                                               |
| `ES2022` | Node.js 16+, modern browsers. Includes `class fields`, `top-level await` |
| `ESNext` | Latest features — only use if you know your runtime supports them        |

**SRE Rule:** Match target to your Node.js version. Node 26 fully supports ES2022+.

---

### `module` — Module format for output files

```json
"module": "NodeNext"
```

Controls what module syntax appears in the compiled `.js` files.

| Value      | Output                                    | Use when                       |
| ---------- | ----------------------------------------- | ------------------------------ |
| `CommonJS` | `require()` / `module.exports`            | Legacy Node.js                 |
| `ESNext`   | `import` / `export`                       | Browser bundles with a bundler |
| `NodeNext` | `import` / `export` with `.js` extensions | **Modern Node.js**             |
| `Node16`   | Same as NodeNext                          | Older equivalent               |

`NodeNext` is the correct choice for Node.js 18+. It enforces that imports include the file extension (`./utils.js`), which mirrors how Node's ESM resolver actually works.

---

### `moduleResolution` — How TypeScript finds imported files

```json
"moduleResolution": "NodeNext"
```

Must match `module`. `NodeNext` uses Node's actual resolution algorithm, including reading `"exports"` from `package.json` and respecting the `.js` extension requirement.

---

### `lib` — Type definitions to include

```json
"lib": ["ES2022"]
```

Tells TypeScript which built-in APIs exist. If you write `Promise` or `Array.prototype.flat()`, TypeScript checks against these lib definitions.

- `ES2022` — includes ES2022 standard APIs
- `DOM` — browser APIs (window, document) — **do NOT include for Node.js**

---

### `outDir` and `rootDir`

```json
"outDir": "./dist",
"rootDir": "./src"
```

- `rootDir` — Where your TypeScript source files live. TypeScript replicates this structure under `outDir`.
- `outDir` — Where compiled `.js` files go.

`src/utils/helper.ts` → compiles to → `dist/utils/helper.js`

---

### `strict` — Enables all strict type checks at once

```json
"strict": true
```

This is a **bundle** that enables:

| Flag                           | What it catches                                  |
| ------------------------------ | ------------------------------------------------ |
| `strictNullChecks`             | Prevents treating `null`/`undefined` as any type |
| `strictFunctionTypes`          | Stricter function parameter checking             |
| `noImplicitAny`                | Errors when TypeScript infers `any`              |
| `strictBindCallApply`          | Types `call`, `apply`, `bind` correctly          |
| `strictPropertyInitialization` | Class properties must be initialized             |

**Always use `"strict": true`.** Code written without it has a false sense of type safety. This is the single most important tsconfig option.

---

### `noUncheckedIndexedAccess`

```json
"noUncheckedIndexedAccess": true
```

Not included in `strict`, but should be. When you access an array by index:

```typescript
const items = ['a', 'b', 'c'];
const first = items[0]; // Without this flag: string. With it: string | undefined
```

Forces you to handle the case where the index might be out of bounds.

---

### `noImplicitReturns`

```json
"noImplicitReturns": true
```

Errors if not all code paths in a function return a value:

```typescript
function getStatus(code: number): string {
  if (code === 200) return 'ok';
  // ERROR: Function lacks ending return statement — caught by this flag
}
```

---

### `noFallthroughCasesInSwitch`

```json
"noFallthroughCasesInSwitch": true
```

Errors if a `switch` case falls through to the next case without a `break` or `return`.

---

### `forceConsistentCasingInFileNames`

```json
"forceConsistentCasingInFileNames": true
```

macOS and Windows have case-insensitive filesystems. Linux (where CI runs) is case-sensitive. This flag catches import casing mismatches before they blow up in CI.

```typescript
import { foo } from './Utils.js'; // file is utils.ts — error on Linux in CI
```

---

### `skipLibCheck`

```json
"skipLibCheck": true
```

Skips type-checking `.d.ts` declaration files in `node_modules`. Speeds up compilation and avoids errors from poorly-typed third-party packages. Safe to keep on in all projects.

---

### `declaration` and `declarationMap`

```json
"declaration": true,
"declarationMap": true
```

`declaration: true` — emits `.d.ts` files alongside `.js`. Required if you publish a TypeScript library so consumers get type information.

`declarationMap: true` — emits `.d.ts.map` files, allowing IDEs to "Go to definition" and land in the original `.ts` source instead of the compiled `.d.ts`.

---

### `sourceMap`

```json
"sourceMap": true
```

Emits `.js.map` files. When an error occurs in compiled `.js` at runtime, the stack trace maps back to the original `.ts` line number. Essential for debugging in production.

---

### `esModuleInterop`

```json
"esModuleInterop": true
```

Allows `import os from 'node:os'` for CommonJS modules that use `module.exports = ...`. Without this, you'd need `import * as os from 'node:os'`. Recommended for all projects.

---

## `include` and `exclude`

```json
"include": ["src/**/*"],
"exclude": ["node_modules", "dist"]
```

- `include` — Glob patterns of files TypeScript should compile.
- `exclude` — Patterns to skip. `node_modules` and `dist` are excluded by default even if not listed.

---

## Pitfalls

1. **`"strict": false`** — The single most common mistake. Always enable it from day one. Retrofitting strict mode into a large codebase is painful.

2. **Mismatching `module` and `moduleResolution`** — Always set them to the same value (`NodeNext`/`NodeNext` or `ESNext`/`Bundler`).

3. **Omitting file extensions in imports** — With `moduleResolution: NodeNext`, TypeScript requires `./utils.js` (the output extension) not `./utils` or `./utils.ts`. This confuses beginners.

4. **Not emitting sourcemaps** — Without `sourceMap: true`, production errors point to minified/compiled line numbers. Debugging becomes a nightmare.

5. **Setting `target` too low** — If you set `target: ES5` but use `async/await`, TypeScript will add a polyfill but the output code balloons in size.
