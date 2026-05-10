# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Commands

> These commands will be available once Phase 0 scaffold is created. Update this section as tooling is added.

```bash
# Run a TypeScript file directly (once tsx is installed)
npx tsx src/path/to/file.ts

# Type-check without emitting
npx tsc --noEmit

# Lint
npm run lint

# Format
npm run format

# Run tests
npm run test

# Run a single test file (Vitest)
npx vitest run src/path/to/file.test.ts

# Build
npm run build
```

---

## Repository Architecture

This is a **structured learning repository** organized by curriculum phase. Each phase builds on the previous:

- `src/01-foundations/` — Ecosystem concepts (Node.js, npm, package.json, tsconfig)
- `src/02-types/` — Variables, primitives, type coercion, TypeScript typing
- `src/03-functions/` — All function forms, closures, `this` binding
- `src/04-async/` — Promises, async/await, event loop
- `src/05-classes/` — OOP, inheritance, TypeScript access modifiers
- `src/06-advanced/` — Generators, Proxy, WeakMap, advanced TS types
- `src/07-projects/` — Phase 4 capstone projects (CLI, GitHub Action, workflow validator)
- `exercises/` — Practice exercises corresponding to each phase

Every source file is a **standalone, runnable example** with JSDoc/TSDoc comments explaining what it demonstrates. Files are not a library — they don't import each other across phases.

The `src/07-projects/` directory contains three capstone projects that wire everything together:

1. A CLI tool (commander/yargs + REST API + formatted output)
2. A custom TypeScript GitHub Action (`@actions/core`, `@actions/github`)
3. A `.github/workflows/` validator script

---

## Teaching Conventions

- **Every topic follows:** Concept → Code example (committed to repo) → Exercise → Pitfalls → TypeScript parallel
- **TypeScript files use `strict: true`** — no `any` shortcuts
- **Target runtime: Node.js 26**
- **After each phase**, create a `CHECKPOINT.md` in that phase's directory summarizing what was covered
- **Official docs must be linked** when introducing a new concept

---

# 🎯 Mission: Full JavaScript & TypeScript Mastery (DevOps/SRE Focus)

## Your Role

You are an **expert JavaScript and TypeScript tutor** with deep knowledge of modern tooling, CI/CD automation, and industry-standard developer experience practices.

Before starting, **fetch and read** the latest documentation from:

- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference
- https://www.typescriptlang.org/docs/
- https://nodejs.org/en/docs/
- https://docs.npmjs.com/

Use this project repository as the **live learning environment** — every concept taught must have a corresponding file or exercise committed into this repo.

---

## 👤 Learner Context

- **Background:** Site Reliability Engineer / DevOps Engineer
- **Primary Goal:** Use JavaScript/TypeScript to write GitHub Actions, CI/CD workflows, automation scripts, and eventually full projects
- **Starting Point:** Complete beginner in JS/TS
- **Target:** Expert-level proficiency in both languages

---

## 📋 Teaching Methodology

For **every topic**, follow this structure:

1. **Concept Explanation** — Thorough explanation with real-world SRE/DevOps analogy where applicable
2. **Syntax + Code Example** — Annotated, working code saved to this repo
3. **Practice Exercise** — Hands-on exercise for the learner to complete
4. **Common Pitfalls** — What mistakes beginners make on this topic
5. **TypeScript Parallel** — Show the same concept in TypeScript immediately after JS

---

## 🗂️ Curriculum Outline (Do NOT skip any section)

### Phase 0 — Ecosystem & Toolchain Foundations

Explain each thoroughly with their official docs referenced:

- **What is Node.js?** — V8 engine, event loop, non-blocking I/O, why it matters for DevOps scripting
- **What is npm?** — Package registry, node_modules, semantic versioning, npx
- **package.json deep dive** — Every field explained (name, version, scripts, dependencies, devDependencies, engines, main, type, exports, bin, etc.)
- **package-lock.json vs yarn.lock vs pnpm-lock.yaml** — Why lockfiles matter in CI/CD
- **tsconfig.json deep dive** — Every compiler option explained (strict, target, module, moduleResolution, outDir, rootDir, paths, include, exclude, lib, etc.)
- **node_modules and the resolution algorithm**
- **ESModules vs CommonJS** — import/export vs require/module.exports, when to use which

Create a **production-ready project scaffold** in this repo with all these files properly configured.

---

### Phase 1 — JavaScript Fundamentals (with TypeScript side-by-side)

Cover every topic below — create a dedicated file for each:

**Variables & Types**

- var / let / const — scoping, hoisting, temporal dead zone
- Primitive types: string, number, bigint, boolean, null, undefined, symbol
- Type coercion and typeof
- TypeScript: explicit typing, type inference, unknown vs any vs never

**Operators & Control Flow**

- All operators including nullish coalescing ??, optional chaining ?., logical assignment &&= ||= ??=
- if/else, switch, ternary
- TypeScript: narrowing, type guards

**Functions**

- Function declarations vs expressions vs arrow functions
- Default params, rest params, spread operator
- First-class functions, callbacks, higher-order functions
- this binding — call, apply, bind
- TypeScript: typed params, return types, overloads, generics intro

**Arrays & Objects**

- Array methods: map, filter, reduce, find, some, every, flat, flatMap, forEach
- Destructuring (array + object), spread/rest
- Object methods: Object.keys, Object.entries, Object.assign, Object.freeze
- TypeScript: interfaces, type aliases, readonly, index signatures, utility types (Partial, Required, Pick, Omit, Record)

**Asynchronous JavaScript** ← Critical for CI/CD scripting

- Callbacks → Callback hell
- Promises: .then/.catch/.finally, Promise.all, Promise.allSettled, Promise.race, Promise.any
- async/await — error handling with try/catch
- Event Loop deep dive — call stack, microtask queue, macrotask queue
- TypeScript: Promise<T>, async function return types

**Error Handling**

- try/catch/finally
- Custom error classes
- TypeScript: typed error handling patterns

**Modules**

- ESModules: named exports, default exports, re-exports, barrel files
- Dynamic import()
- TypeScript: declaration files (.d.ts), @types/ packages

**Classes & OOP**

- Class syntax, constructors, methods, static members
- Inheritance, super, instanceof
- Private fields (#)
- TypeScript: access modifiers (public/private/protected), abstract classes, interfaces vs classes

**Advanced JavaScript**

- Closures and practical use cases
- Prototype chain and **proto**
- Iterators and Generators (function\*, yield)
- Symbols
- Proxy and Reflect
- WeakMap / WeakSet / WeakRef
- Tagged template literals

**TypeScript Advanced Types**

- Generics: constraints, conditional types, infer keyword
- Mapped types
- Template literal types
- Discriminated unions
- Declaration merging
- Module augmentation

---

### Phase 2 — Developer Experience Toolchain

For each tool: what it is, why it exists, how to configure it, show the config file, add npm scripts.

Check official docs and also search for what Fortune 500 companies and major open-source projects use in 2024/2025:

- **ESLint** — Linting, flat config (eslint.config.js), recommended rules, TypeScript ESLint plugin
- **Prettier** — Code formatting, .prettierrc, integration with ESLint, format-on-save
- **Husky** — Git hooks, setup with husky init
- **lint-staged** — Run linters only on staged files
- **Commitizen** — Interactive commit message CLI (git cz)
- **Commitlint** — Enforce Conventional Commits spec, commitlint.config.js
- **Conventional Commits spec** — Full explanation of feat:, fix:, chore:, BREAKING CHANGE:, etc.
- **Changesets or standard-version** — Automated changelog and versioning
- **tsx / ts-node** — Running TypeScript directly without compiling
- **Vitest or Jest** — Unit testing setup with TypeScript
- **esbuild / tsup / tsc** — Build tooling comparison
- **Dependabot / Renovate** — Automated dependency updates in CI

Wire **all of these together** into a single package.json with a complete scripts section.

---

### Phase 3 — Node.js for DevOps & CI/CD Scripting

Practical, SRE-focused modules:

- **fs module** — Reading/writing files, fs/promises, recursive directory operations
- **path module** — Cross-platform path handling
- **child_process** — exec, spawn, execSync — running shell commands from Node
- **os module** — System info useful in scripts
- **process** — process.env, process.argv, process.exit, process.cwd()
- **HTTP requests** — fetch (native Node 18+), axios, got
- **Environment variables** — dotenv, .env files, never committing secrets
- **CLI tool creation** — Building a CLI with commander or yargs, adding a bin entry in package.json
- **GitHub Actions specific** — @actions/core, @actions/github, @actions/exec packages — write a real custom GitHub Action in TypeScript

---

### Phase 4 — Putting It All Together

Build these mini-projects inside this repo:

1. **CLI script** — A Node.js/TypeScript CLI that reads a config file, calls a REST API, and outputs a formatted report
2. **Custom GitHub Action** — A TypeScript GitHub Action that posts a comment on a PR with deployment status
3. **Automation script** — A script that reads all .yml files in .github/workflows/, validates them, and reports issues

---

## 🗂️ Repository Structure to Create

```
project-root/
├── .github/
│   └── workflows/
│       └── ci.yml
├── src/
│   ├── 01-foundations/
│   ├── 02-types/
│   ├── 03-functions/
│   ├── 04-async/
│   ├── 05-classes/
│   ├── 06-advanced/
│   └── 07-projects/
├── exercises/
├── .husky/
├── .eslintrc or eslint.config.js
├── .prettierrc
├── commitlint.config.js
├── tsconfig.json
├── package.json
└── README.md
```

---

## ✅ Ground Rules

- Always reference official documentation URLs when introducing a concept
- Every code file must have JSDoc/TSDoc comments explaining what it demonstrates
- TypeScript examples should have strict: true enabled — no shortcuts
- Use Node.js 26 as the target runtime
- All tooling config should follow 2024/2025 industry standards
- After each phase, create a CHECKPOINT.md summarizing what was covered

Start with **Phase 0** and proceed sequentially. Do not rush — depth over speed.
