/**
 * Phase 1 — Lesson 4 (TypeScript): Typed Functions
 * Docs: https://www.typescriptlang.org/docs/handbook/2/functions.html
 *
 * Run: npx tsx src/03-functions/01-functions.ts
 */

// =============================================================================
// TYPED PARAMETERS AND RETURN TYPES
// =============================================================================

// Annotate parameters and return type explicitly:
function add(a: number, b: number): number {
  return a + b;
}

// Arrow with return type annotation:
const multiply = (a: number, b: number): number => a * b;

// void — function returns nothing
function logMessage(message: string): void {
  console.log(`[INFO] ${message}`);
}

logMessage('Server started');
console.log(add(3, 4));
console.log(multiply(3, 4));

// =============================================================================
// OPTIONAL AND DEFAULT PARAMETERS
// =============================================================================

// Optional parameter — must come after required params
function createEndpoint(host: string, port?: number): string {
  const p = port ?? 80;
  return `${host}:${p}`;
}

// Default parameter — also optional, has a fallback value
function retry(fn: () => void, attempts: number = 3): void {
  console.log(`Retrying ${attempts} times`);
}

console.log(createEndpoint('example.com')); // example.com:80
console.log(createEndpoint('example.com', 443)); // example.com:443
retry(() => {}); // 3 attempts

// =============================================================================
// REST PARAMETERS WITH TYPE
// =============================================================================

function sumAll(...numbers: number[]): number {
  return numbers.reduce((a, b) => a + b, 0);
}

function logLevel(level: 'info' | 'warn' | 'error', ...messages: string[]): void {
  console.log(`[${level.toUpperCase()}]`, messages.join(' '));
}

console.log(sumAll(1, 2, 3, 4));
logLevel('warn', 'High CPU:', '95%');

// =============================================================================
// FUNCTION TYPE SIGNATURES
// =============================================================================

// Define a type for functions:
type Transformer = (input: string) => string;
type Predicate<T> = (value: T) => boolean;
type Callback<T, R> = (error: Error | null, result: T | null) => R;

// Use the types:
const trim: Transformer = (s) => s.trim();
const isLong: Predicate<string> = (s) => s.length > 10;

console.log(trim('  hello  '));
console.log(isLong('short'));
console.log(isLong('this is a long string'));

// =============================================================================
// FUNCTION OVERLOADS — multiple signatures for one function
// =============================================================================

// TypeScript overloads declare multiple signatures before the implementation.
// Useful when a function behaves differently based on input types.

function format(value: number): string;
function format(value: string): string;
function format(value: Date): string;
function format(value: number | string | Date): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'number') return value.toFixed(2);
  return value.trim();
}

console.log(format(3.14159)); // 3.14
console.log(format('  hello  ')); // hello
console.log(format(new Date('2024-01-01'))); // 2024-01-01T00:00:00.000Z

// =============================================================================
// GENERICS INTRODUCTION — functions that work on any type
// =============================================================================

// Without generics, you'd need separate functions for each type:
// function firstString(arr: string[]): string { return arr[0]; }
// function firstNumber(arr: number[]): number { return arr[0]; }

// With generics, one function handles all types:
function first<T>(arr: T[]): T | undefined {
  return arr[0];
}

function identity<T>(value: T): T {
  return value;
}

// TypeScript INFERS the generic type from the argument:
const firstServer = first(['web-01', 'web-02', 'web-03']); // inferred: string | undefined
const firstPort = first([8080, 3000, 443]); // inferred: number | undefined

console.log(firstServer); // web-01
console.log(firstPort); // 8080

// Generic with constraint — T must extend some type:
function getLength<T extends { length: number }>(value: T): number {
  return value.length;
}

console.log(getLength('hello')); // 5
console.log(getLength([1, 2, 3])); // 3
// console.log(getLength(42));     // ERROR: number doesn't have .length

// Generic factory:
function createPair<K, V>(key: K, value: V): [K, V] {
  return [key, value];
}

const pair = createPair('timeout', 30); // type: [string, number]
console.log(pair);

// =============================================================================
// TYPED HIGHER-ORDER FUNCTIONS
// =============================================================================

// A function that takes a function and returns a function:
function withLogging<T extends unknown[], R>(
  fn: (...args: T) => R,
  name: string
): (...args: T) => R {
  return (...args: T): R => {
    console.log(`Calling ${name} with`, args);
    const result = fn(...args);
    console.log(`${name} returned`, result);
    return result;
  };
}

const loggedAdd = withLogging((a: number, b: number) => a + b, 'add');
loggedAdd(3, 4); // logs: Calling add with [3, 4]; add returned 7
