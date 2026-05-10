/**
 * Phase 1 — Lesson 2 (TypeScript): unknown vs any vs never
 * Docs: https://www.typescriptlang.org/docs/handbook/2/types-from-types.html
 *
 * Run: npx tsx src/02-types/02-primitives.ts
 */

// =============================================================================
// TypeScript primitive type annotations
// =============================================================================

const greeting: string = 'hello';
const count: number = 42;
const big: bigint = 100n;
const flag: boolean = true;
const nothing: null = null;
const missing: undefined = undefined;
const sym: symbol = Symbol('unique');

console.log(greeting, count, big, flag, nothing, missing, sym.description);

// =============================================================================
// any — the escape hatch (AVOID)
// =============================================================================

// 'any' tells TypeScript: "I don't care, don't check this at all"
let dangerous: any = 5;
dangerous = 'hello';
dangerous = true;
dangerous.nonExistentMethod(); // NO ERROR from TypeScript — but crashes at runtime!

// Use any only when migrating JavaScript code to TypeScript.
// It defeats the entire purpose of TypeScript.

// =============================================================================
// unknown — the type-safe alternative to any
// =============================================================================

// 'unknown' tells TypeScript: "I don't know the type yet, but CHECK before I use it"
let safeValue: unknown = fetchSomeData();

// You CANNOT use unknown without first narrowing it:
// console.log(safeValue.length); // TS ERROR — could be anything

// You MUST check the type first (type narrowing):
if (typeof safeValue === 'string') {
  console.log('String length:', safeValue.length); // ✓ — TypeScript now knows it's string
}

if (typeof safeValue === 'number') {
  console.log('Doubled:', safeValue * 2); // ✓
}

// SRE Use: API responses, JSON.parse(), process.argv — always treat as unknown first.
function parseConfig(raw: unknown): { port: number } {
  if (
    typeof raw === 'object' &&
    raw !== null &&
    'port' in raw &&
    typeof (raw as Record<string, unknown>).port === 'number'
  ) {
    return raw as { port: number };
  }
  throw new Error('Invalid config shape');
}

const parsed = parseConfig(JSON.parse('{"port": 8080}'));
console.log('Port:', parsed.port);

// =============================================================================
// never — the type that represents "impossible" or "this code never runs"
// =============================================================================

// Function that NEVER returns (throws or infinite loops):
function crashNow(message: string): never {
  throw new Error(message);
}

// Exhaustive switch — TypeScript ensures all cases are handled:
type Status = 'healthy' | 'degraded' | 'down';

function handleStatus(status: Status): string {
  switch (status) {
    case 'healthy':
      return '✓ All good';
    case 'degraded':
      return '⚠ Reduced capacity';
    case 'down':
      return '✗ Service unavailable';
    default:
      // If we add a new Status value without handling it, TypeScript errors here.
      const exhaustive: never = status;
      crashNow(`Unhandled status: ${exhaustive}`);
  }
}

console.log(handleStatus('healthy'));
console.log(handleStatus('down'));

// never is also the return type of functions that always throw:
// function alwaysThrows(): never { throw new Error('always'); }

// =============================================================================
// COMPARISON: any vs unknown vs never
// =============================================================================
//
// any     → "any type — don't check anything" (escape hatch, avoid)
// unknown → "some type — check before using" (safe replacement for any)
// never   → "no type — this is impossible" (exhaustive checks, infinite loops)
//
// Think of it as a spectrum:
//   any    = "do whatever you want" (unsafe)
//   unknown = "prove what it is first" (safe)
//   never  = "this path cannot exist" (used for type narrowing completeness)

// =============================================================================
// TYPE NARROWING — TypeScript patterns
// =============================================================================

function processInput(input: string | number | boolean): string {
  // typeof narrowing
  if (typeof input === 'string') {
    return input.toUpperCase(); // TypeScript knows: string
  }
  if (typeof input === 'number') {
    return input.toFixed(2); // TypeScript knows: number
  }
  // TypeScript knows: only boolean remains
  return input ? 'yes' : 'no';
}

console.log(processInput('hello')); // HELLO
console.log(processInput(3.14159)); // 3.14
console.log(processInput(true)); // yes

// instanceof narrowing:
function formatError(error: unknown): string {
  if (error instanceof Error) {
    return `Error: ${error.message}`; // TypeScript knows: Error
  }
  return `Unknown error: ${String(error)}`;
}

// Truthiness narrowing:
function greet(name: string | null | undefined): string {
  if (!name) return 'Hello, stranger';
  return `Hello, ${name}`; // TypeScript knows: string (null/undefined eliminated)
}

console.log(greet(null)); // Hello, stranger
console.log(greet('Alice')); // Hello, Alice

// Custom type guard (is):
function isString(value: unknown): value is string {
  return typeof value === 'string';
}

const maybeString: unknown = 'hello';
if (isString(maybeString)) {
  console.log(maybeString.toUpperCase()); // TypeScript knows: string
}

// =============================================================================
// HELPER FUNCTION (placeholder)
// =============================================================================

function fetchSomeData(): unknown {
  return 'some data from API';
}
