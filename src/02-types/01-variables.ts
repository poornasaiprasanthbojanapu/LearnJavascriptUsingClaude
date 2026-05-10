/**
 * Phase 1 — Lesson 1 (TypeScript): Variables and Type Annotations
 * Docs: https://www.typescriptlang.org/docs/handbook/2/everyday-types.html
 *
 * Run: npx tsx src/02-types/01-variables.ts
 */

// =============================================================================
// EXPLICIT TYPE ANNOTATIONS
// =============================================================================

// Syntax: let variableName: Type = value;
let username: string = 'sre-engineer';
let port: number = 8080;
let isHealthy: boolean = true;

// TypeScript INFERS types — you often don't need to annotate
let inferredString = 'auto-detected as string'; // TypeScript sees: string
let inferredNumber = 42; // TypeScript sees: number
let inferredBool = false; // TypeScript sees: boolean

// This is type INFERENCE — TypeScript is smart enough to figure it out.
// Only annotate when inference fails or when making intent explicit.

// =============================================================================
// TYPE ERRORS AT COMPILE TIME (not runtime)
// =============================================================================

let retries: number = 3;
// retries = 'three'; // TS ERROR: Type 'string' is not assignable to type 'number'
// retries = true;    // TS ERROR: Type 'boolean' is not assignable to type 'number'

// In JavaScript these would silently work and cause bugs later.
// TypeScript catches them before you ever run the code.

// =============================================================================
// UNION TYPES — a variable can be one of several types
// =============================================================================

let id: string | number; // can be either
id = '42'; // OK
id = 42; // OK
// id = true;              // ERROR

let apiResponse: string | null = null; // null is explicit
apiResponse = 'OK';
apiResponse = null;

// =============================================================================
// LITERAL TYPES — restrict to specific values
// =============================================================================

let httpMethod: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET';
httpMethod = 'POST';
// httpMethod = 'PATCH'; // ERROR — PATCH is not in the literal union

let statusCode: 200 | 400 | 404 | 500 = 200;
statusCode = 404;
// statusCode = 302; // ERROR

// SRE Use: Literal types enforce valid values at compile time.
// Beats runtime validation for internal code.

// =============================================================================
// const and TYPE WIDENING vs NARROWING
// =============================================================================

// With const, TypeScript narrows to the literal type:
const METHOD = 'GET'; // type is "GET" (not string)
const STATUS = 200; // type is 200 (not number)

// With let, TypeScript widens to the general type:
let method = 'GET'; // type is string (not "GET")
let status = 200; // type is number (not 200)

// To keep the literal type with let:
let method2 = 'GET' as const; // type is "GET"
let status2 = 200 as const; // type is 200

console.log(METHOD, STATUS, method, status, method2, status2);

// =============================================================================
// TYPE ASSERTIONS — telling TypeScript what you know
// =============================================================================

const rawInput = '42'; // TypeScript infers: string
const parsed = Number(rawInput); // TypeScript infers: number — correct!

// Sometimes TypeScript doesn't know, and you need to assert:
const element = document as unknown; // pretend we fetched something unknown
// In Node.js scripts you'll more commonly see:
const data = JSON.parse('{"port": 8080}') as { port: number };
console.log('parsed port:', data.port); // TypeScript knows port is number

// =============================================================================
// TYPE ALIASES — name a complex type for reuse
// =============================================================================

type Port = number;
type Hostname = string;
type Environment = 'dev' | 'staging' | 'prod';

const env: Environment = 'prod';
const appPort: Port = 3000;
const host: Hostname = 'api.example.com';

console.log(`Deploying to ${env}: ${host}:${appPort}`);

// =============================================================================
// OBJECT TYPES with const
// =============================================================================

// Type annotation on an object:
const serverConfig: { host: string; port: number; ssl: boolean } = {
  host: 'localhost',
  port: 443,
  ssl: true,
};

// readonly — enforces immutability at the TYPE level
const frozenConfig: { readonly host: string; readonly port: number } = {
  host: 'prod.example.com',
  port: 443,
};
// frozenConfig.port = 80; // TS ERROR: Cannot assign to 'port' because it is a read-only property

console.log(serverConfig, frozenConfig);

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Overusing type annotations
//   BAD:  const name: string = 'Alice'; // redundant — TypeScript infers string
//   GOOD: const name = 'Alice';         // let inference work
//   ANNOTATE when: function parameters, return types, and non-obvious cases
//
// PITFALL 2: Using 'any' as an escape hatch
//   let x: any = 5; x = 'hello'; x.nonexistent.method(); // no errors — defeats the point
//   Use 'unknown' instead (covered in 02-primitives.ts)
//
// PITFALL 3: Type assertion vs runtime check
//   const data = JSON.parse(input) as MyType;
//   This doesn't validate at runtime — if input is wrong, your code still breaks.
//   For true runtime safety, use zod or a validation library.
