# Phase 1 — Classes Checkpoint

## Covered

- Class syntax: constructor, methods, static members, static properties (`01-classes.js`)
- Private fields `#` — truly private, not just convention (`01-classes.js`)
- Inheritance: `extends`, `super()`, overriding methods, `instanceof` (`01-classes.js`)
- Getters/setters with validation (`01-classes.js`)
- TypeScript: `public`/`private`/`protected`/`readonly`, parameter properties shorthand (`01-classes.ts`)
- Abstract classes — define required structure for subclasses (`01-classes.ts`)
- Interfaces vs classes — interface = structure only, class = structure + implementation (`01-classes.ts`)
- Generic classes (`01-classes.ts`)

## Key rules

- Always call `super()` first in subclass constructors (before any `this` access)
- Use `#field` for true privacy — `_field` is just a naming convention with no enforcement
- Abstract classes cannot be instantiated — use them as base templates
- Prefer interfaces for defining contracts (especially for function parameters)

## Commands

```bash
node src/05-classes/01-classes.js
npx tsx src/05-classes/01-classes.ts
node exercises/05-classes/exercise-01.js
```

## Next: Advanced JavaScript (`src/06-advanced/`)
