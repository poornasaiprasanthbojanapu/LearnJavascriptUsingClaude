# Phase 2 — ESLint & Prettier

Docs: https://eslint.org/docs/latest/ | https://prettier.io/docs/en/

---

## ESLint — catching bugs and enforcing code style

ESLint statically analyzes your code WITHOUT running it. It catches:

- Likely bugs: `==` instead of `===`, unused variables, unreachable code
- Style issues: spacing, naming conventions, import order
- TypeScript-specific issues: `any` usage, missing return types

### How it works

1. Parse your code into an AST (Abstract Syntax Tree)
2. Run each rule's visitor on the AST
3. Report violations with line numbers and severities (`error` / `warn`)

### Our config: `eslint.config.js` (ESLint v9 flat config)

```javascript
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  js.configs.recommended, // ESLint's built-in recommended rules
  tseslint.configs.recommended, // TypeScript-specific rules
  {
    files: ['src/**/*.{js,ts}'],
    rules: {
      'no-console': 'off', // we use console for learning
      '@typescript-eslint/no-explicit-any': 'error', // ban 'any'
    },
  },
  { ignores: ['node_modules/', 'dist/'] }
);
```

### Key rules explained

| Rule                                               | What it catches                       |
| -------------------------------------------------- | ------------------------------------- |
| `no-unused-vars`                                   | Variables declared but never used     |
| `no-undef`                                         | Variables used without being declared |
| `eqeqeq`                                           | Using `==` instead of `===`           |
| `no-console`                                       | Console calls left in production code |
| `@typescript-eslint/no-explicit-any`               | Using `any` type                      |
| `@typescript-eslint/explicit-function-return-type` | Missing return type annotations       |

### Commands

```bash
npm run lint          # check for issues
npm run lint:fix      # auto-fix what's fixable
npx eslint src/file.ts  # check a specific file
```

### SRE/DevOps context

ESLint runs in CI (`npm run lint`) and blocks merges on failures.
In your GitHub Action (Phase 3), ESLint output is captured and reported as annotations directly on the PR.

---

## Prettier — opinionated code formatter

Prettier does ONE thing: format code. It doesn't check for bugs.
The philosophy: eliminate ALL style debates. One format, no arguments.

### Our config: `.prettierrc`

```json
{
  "semi": true, // semicolons at end of statements
  "singleQuote": true, // 'single' not "double"
  "trailingComma": "es5", // trailing commas where valid in ES5
  "printWidth": 100, // line length limit
  "tabWidth": 2 // 2-space indentation
}
```

### Integration with ESLint

Prettier and ESLint can conflict (e.g., both have opinions on spacing).
Solution: `typescript-eslint` + Prettier config — ESLint delegates ALL formatting rules to Prettier.

### Commands

```bash
npm run format         # format all files
npm run format:check   # check without writing (used in CI)
npx prettier --write src/file.ts  # format a specific file
```

### Format on save (VS Code)

Add to `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode"
}
```

---

## Husky & lint-staged — Git hooks made easy

**Husky** runs scripts on git events (pre-commit, commit-msg, pre-push).
**lint-staged** runs linters only on STAGED files (not the whole repo — much faster).

### How they work together

```
git commit
  → husky pre-commit hook fires
    → lint-staged runs
      → ESLint + Prettier on staged files only
      → if any fail: commit is BLOCKED
  → husky commit-msg hook fires
    → commitlint checks the commit message
    → if invalid: commit is BLOCKED
```

### Our hooks

`.husky/pre-commit`:

```bash
npx lint-staged
```

`.husky/commit-msg`:

```bash
npx --no -- commitlint --edit $1
```

### lint-staged config (in package.json)

```json
"lint-staged": {
  "*.{js,ts,mjs,cjs}": ["eslint --fix", "prettier --write"],
  "*.{json,md,yml,yaml}": ["prettier --write"]
}
```

### SRE/DevOps impact

Hooks enforce quality locally — before code even hits CI.
Catches formatting and lint issues in <2 seconds vs waiting for a 5-minute CI run.

---

## Commitizen & Commitlint — Conventional Commits

### Conventional Commits spec (https://www.conventionalcommits.org)

Format: `<type>[optional scope]: <description>`

```
feat: add retry logic to deployment script
fix(api): handle null response from health endpoint
chore: update dependencies
docs: add runbook for database failover
refactor(worker): extract queue processor into separate module
test: add unit tests for rate limiter
ci: add node 26 to test matrix

BREAKING CHANGE: remove deprecated --force flag
```

Types:
| Type | Meaning |
|---|---|
| `feat` | New feature (triggers MINOR version bump) |
| `fix` | Bug fix (triggers PATCH version bump) |
| `BREAKING CHANGE` | Breaking change in footer (triggers MAJOR version bump) |
| `chore` | Maintenance, no production code change |
| `docs` | Documentation only |
| `refactor` | Code restructure, no behavior change |
| `test` | Adding or fixing tests |
| `ci` | CI/CD changes |
| `perf` | Performance improvement |

### Commitlint — enforces the spec

Our config `commitlint.config.js`:

```javascript
export default { extends: ['@commitlint/config-conventional'] };
```

The commit-msg hook rejects commits that don't follow the spec:

```bash
git commit -m "fixed stuff"
# ERROR: subject may not be empty, type may not be empty
```

### Changesets — automated versioning and changelogs

```bash
npx changeset           # create a changeset (what changed and why)
npx changeset version   # bump versions based on changesets
npx changeset publish   # publish to npm
```

---

## Vitest — Unit Testing

Docs: https://vitest.dev/

Vitest is a fast test runner built for Vite/modern tooling. It uses the same config as your project (no separate babel/ts setup needed).

### Example test file

```typescript
// src/utils/clamp.test.ts
import { describe, it, expect } from 'vitest';

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

describe('clamp', () => {
  it('returns value when in range', () => {
    expect(clamp(50, 0, 100)).toBe(50);
  });

  it('clamps to min when below range', () => {
    expect(clamp(-5, 0, 100)).toBe(0);
  });

  it('clamps to max when above range', () => {
    expect(clamp(150, 0, 100)).toBe(100);
  });
});
```

```bash
npm test              # run all tests once
npm run test:watch    # watch mode
npm run test:coverage # coverage report
npx vitest run src/utils/clamp.test.ts  # run one file
```

---

## tsx vs ts-node — Running TypeScript directly

Both let you run `.ts` files without compiling first.

|               | tsx                 | ts-node               |
| ------------- | ------------------- | --------------------- |
| Speed         | Very fast (esbuild) | Slower (tsc)          |
| Type checking | No (transpile only) | Optional              |
| ESM support   | Yes                 | Requires config       |
| Usage         | `npx tsx file.ts`   | `npx ts-node file.ts` |

**Use tsx** for dev and scripts. **Use tsc** for CI type checking.

```bash
npx tsx src/scripts/deploy.ts    # run script
npx tsx watch src/index.ts       # watch mode (restarts on change)
npm run typecheck                 # tsc --noEmit (type check only, no output)
```

---

## Build Tools: tsup vs tsc

| Tool      | Strengths                                     | Use when                 |
| --------- | --------------------------------------------- | ------------------------ |
| `tsc`     | Official, accurate types, declaration files   | Library publishing       |
| `tsup`    | Fast (esbuild), ESM+CJS dual output, bundling | CLIs, scripts, libraries |
| `esbuild` | Fastest, raw control                          | Custom build pipelines   |

Our project uses `tsup`:

```bash
npm run build   # tsup src/index.ts --format esm,cjs --dts --clean
```

---

## Dependabot — Automated Dependency Updates

Add `.github/dependabot.yml` to get automated PRs for dependency updates:

```yaml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
    groups:
      devDependencies:
        patterns: ['*']
        dependency-type: development
```

Dependabot creates PRs that update your package-lock.json. Review them, run CI, merge.
