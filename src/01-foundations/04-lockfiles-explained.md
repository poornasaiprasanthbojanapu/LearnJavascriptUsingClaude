# Phase 0 — Lesson 4: Lockfiles

Docs: https://docs.npmjs.com/cli/v10/configuring-npm/package-lock-json

## What is a lockfile?

A lockfile records the **exact version of every package** (including transitive dependencies) that was installed. Where `package.json` says "I need `axios ^1.7.0`", the lockfile says "I installed `axios 1.7.9`, and it depended on `follow-redirects 1.15.6`, and that depended on…".

**SRE/DevOps Analogy:**
Package.json is the **blueprint** ("I need 4 bolts of size M6").
The lockfile is the **bill of materials** ("I used M6 bolt, SKU #A-2293, Batch #XY-45, torqued to 12 Nm").

## Why lockfiles matter in CI/CD

Without a lockfile, `npm install` fetches the newest version satisfying each range. This means:

- Your laptop: `axios 1.7.9` (installed 3 months ago)
- CI at 3am: `axios 1.7.12` (just released with a subtle breaking change)
- Production deploy: breaks in ways your local tests didn't catch

**With a lockfile + `npm ci`:** every environment gets the byte-for-byte identical dependency tree.

## The three lockfiles compared

| Lockfile            | Package manager | Install command for CI           |
| ------------------- | --------------- | -------------------------------- |
| `package-lock.json` | npm             | `npm ci`                         |
| `yarn.lock`         | Yarn (v1/v2/v3) | `yarn install --frozen-lockfile` |
| `pnpm-lock.yaml`    | pnpm            | `pnpm install --frozen-lockfile` |

## npm ci vs npm install

```bash
# In CI/CD always use:
npm ci

# npm ci:
#   - Deletes node_modules and reinstalls from scratch
#   - FAILS if package-lock.json is out of sync with package.json
#   - Never modifies the lockfile
#   - Faster than npm install in CI (no lockfile resolution needed)

# npm install:
#   - May update package-lock.json
#   - Skips install if package already satisfies the range
#   - Appropriate for local development
```

## Package-lock.json structure (simplified)

```json
{
  "name": "my-project",
  "lockfileVersion": 3,
  "packages": {
    "": {
      "dependencies": { "axios": "^1.7.0" }
    },
    "node_modules/axios": {
      "version": "1.7.9",
      "resolved": "https://registry.npmjs.org/axios/-/axios-1.7.9.tgz",
      "integrity": "sha512-...",
      "dependencies": {
        "follow-redirects": "^1.15.4"
      }
    },
    "node_modules/follow-redirects": {
      "version": "1.15.6",
      "resolved": "...",
      "integrity": "sha512-..."
    }
  }
}
```

The `integrity` field is a **sha512 hash** of the package tarball. npm verifies this on every `npm ci`, ensuring no one tampered with the package between when you locked it and when you install it.

## Choosing between npm / Yarn / pnpm (2025 context)

| Tool     | When to use                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------- |
| **npm**  | Default. Always available, zero extra setup. Good for solo projects and simple CI.                                        |
| **Yarn** | Preferred by many React/frontend teams. Workspaces support is excellent for monorepos.                                    |
| **pnpm** | Best disk efficiency (hard-links instead of copies). Fastest in large monorepos. Used by Vue, Vite, Turborepo ecosystems. |

**This project uses npm** (simplest, no extra install required).

## Pitfalls

1. **Never commit `node_modules/`** — commit only the lockfile and regenerate via `npm ci`.
2. **Don't gitignore your lockfile** — some generators add it to `.gitignore` by mistake. The lockfile MUST be in version control.
3. **Mixing package managers** — if your repo has both `package-lock.json` and `yarn.lock`, teammates are using different tools and your dependency trees will diverge. Pick one and delete the other.
4. **Dependabot / Renovate** — these tools auto-create PRs that update your lockfile. Review them — they're the safe way to accept upstream updates.

## TypeScript Parallel

No difference — TypeScript packages follow the same lockfile rules. `typescript`, `tsx`, and `@types/*` packages all get pinned in the lockfile like any other package.
