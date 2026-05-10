/**
 * Phase 1 — Lesson 2: Primitive Types
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures
 *
 * Run: node src/02-types/02-primitives.js
 *
 * JavaScript has 7 primitive types (immutable values, not objects):
 * string, number, bigint, boolean, null, undefined, symbol
 */

// =============================================================================
// string
// =============================================================================

console.log('=== string ===');
const single = 'single quotes';
const double = 'double quotes';
const template = `template literal — interpolation: ${1 + 1}`; // preferred

// Multi-line with template literals:
const multiLine = `
  Server: web-01
  Status: healthy
  Uptime: 99.9%
`;

// Common string methods:
const hostname = '  web-01.prod.example.com  ';
console.log(hostname.trim()); // remove whitespace
console.log(hostname.trim().toUpperCase()); // WEB-01.PROD.EXAMPLE.COM
console.log('web-01'.startsWith('web')); // true
console.log('web-01'.includes('-')); // true
console.log('web-01.prod'.split('.')); // ['web-01', 'prod']
console.log('x'.repeat(20)); // 'xxxxxxxxxxxxxxxxxxxx'
console.log('5'.padStart(3, '0')); // '005' (useful for log formatting)

// =============================================================================
// number
// =============================================================================

console.log('\n=== number ===');
// JavaScript has ONE number type for both integers and floats (IEEE 754 double)
const integer = 42;
const float = 3.14;
const negative = -273.15;
const scientific = 1.5e6; // 1,500,000
const hex = 0xff; // 255
const binary = 0b1010; // 10
const octal = 0o17; // 15

// Numeric separators (readability):
const million = 1_000_000;
const bytes = 0xff_ff_ff;

// Special values:
console.log(1 / 0); // Infinity (no error!)
console.log(-1 / 0); // -Infinity
console.log(0 / 0); // NaN — "Not a Number"
console.log(NaN === NaN); // false! NaN is never equal to itself
console.log(Number.isNaN(NaN)); // true — use this instead

// Safe integer limits:
console.log(Number.MAX_SAFE_INTEGER); // 9007199254740991 (2^53 - 1)
console.log(Number.MAX_SAFE_INTEGER + 1 === Number.MAX_SAFE_INTEGER + 2); // true! overflow

// Floating point gotcha:
console.log(0.1 + 0.2); // 0.30000000000000004 (NOT 0.3!)
console.log(Math.round((0.1 + 0.2) * 100) / 100); // 0.3 — use rounding for money

// =============================================================================
// bigint — for integers larger than Number.MAX_SAFE_INTEGER
// =============================================================================

console.log('\n=== bigint ===');
const big = 9007199254740993n; // add 'n' suffix
const alsoHuge = BigInt('12345678901234567890');
console.log(big + 1n); // BigInt arithmetic
// console.log(big + 1);        // TypeError — cannot mix bigint and number

// SRE Use: Processing timestamps in nanoseconds, large IDs from databases, crypto.

// =============================================================================
// boolean
// =============================================================================

console.log('\n=== boolean ===');
const isUp = true;
const isDown = false;

// Truthy and Falsy — critical to understand:
// FALSY values (coerce to false in boolean context):
const falsyValues = [false, 0, -0, 0n, '', null, undefined, NaN];
falsyValues.forEach((v) => {
  console.log(`  ${String(v).padEnd(10)} is falsy: ${!v}`);
});

// EVERYTHING ELSE is truthy — including:
console.log('\n  Truthy examples:');
console.log('  "0" (non-empty string):', Boolean('0')); // true — NOT falsy!
console.log('  [] (empty array)       :', Boolean([])); // true
console.log('  {} (empty object)      :', Boolean({})); // true
console.log('  -1                     :', Boolean(-1)); // true

// SRE Pitfall: if (arr.length) is safe, but if (arr) is ALWAYS true.

// =============================================================================
// null vs undefined
// =============================================================================

console.log('\n=== null vs undefined ===');
// undefined — variable declared but not assigned, or property doesn't exist
let notSet;
console.log('uninitialized let:', notSet); // undefined
console.log('missing property :', {}.foo); // undefined
console.log('missing param    :', ((x) => x)()); // undefined

// null — EXPLICIT absence of value. You set it deliberately.
let user = null; // "no user logged in" — intentional
user = { name: 'Alice' }; // later assigned

// Key distinction:
console.log('typeof null     :', typeof null); // "object" — historic bug in JS!
console.log('typeof undefined:', typeof undefined); // "undefined"
console.log('null == undefined :', null == undefined); // true  (loose equality)
console.log('null === undefined:', null === undefined); // false (strict equality)

// SRE Rule: Always use === for comparisons. == has surprising coercion.

// =============================================================================
// symbol — unique, immutable identifiers
// =============================================================================

console.log('\n=== symbol ===');
const sym1 = Symbol('description');
const sym2 = Symbol('description');
console.log('sym1 === sym2:', sym1 === sym2); // false — always unique!
console.log('sym1.description:', sym1.description); // 'description'

// Use case: property keys that won't collide:
const ID = Symbol('id');
const user2 = { name: 'Bob', [ID]: 42 };
console.log('user2[ID]:', user2[ID]); // 42 — accessed only with the symbol
// Symbols are NOT enumerable in for...in or Object.keys()

// =============================================================================
// typeof operator
// =============================================================================

console.log('\n=== typeof ===');
const typeTests = [42, 'hello', true, undefined, null, Symbol(), [], {}, () => {}];
typeTests.forEach((v) => {
  console.log(`  typeof ${String(v).padEnd(15)} = "${typeof v}"`);
});
// typeof null === "object"  ← the famous JS bug. Use === null to check for null.
// typeof []   === "object"  ← arrays are objects. Use Array.isArray() instead.
// typeof function === "function" ← functions are callable objects

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: 0.1 + 0.2 !== 0.3
//   Never compare floats with ===. Use Math.abs(a - b) < epsilon.
//
// PITFALL 2: typeof null === "object"
//   Check: value === null (not typeof value === "null" — that never works)
//
// PITFALL 3: NaN !== NaN
//   Use Number.isNaN(value) — not value === NaN.
//
// PITFALL 4: Empty array is truthy
//   if ([]) → always true. if ([].length) → false for empty arrays.
//
// PITFALL 5: Mixing bigint and number
//   10n + 5 → TypeError. You must explicitly convert: 10n + BigInt(5)
