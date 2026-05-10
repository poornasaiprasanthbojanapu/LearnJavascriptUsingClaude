/**
 * Phase 1 — Lesson 3: Operators & Control Flow
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators
 *
 * Run: node src/02-types/03-operators.js
 */

// =============================================================================
// COMPARISON OPERATORS
// =============================================================================

console.log('=== Equality ===');
// == (loose) — coerces types before comparing. AVOID.
console.log(0 == false); // true  ← type coercion
console.log('' == false); // true
console.log(null == undefined); // true
console.log(1 == '1'); // true

// === (strict) — no coercion. ALWAYS use this.
console.log(0 === false); // false
console.log(1 === '1'); // false
console.log(null === undefined); // false

// SRE Rule: Always === unless you explicitly want loose comparison (rare).

// =============================================================================
// NULLISH COALESCING (??) — one of the most useful modern operators
// =============================================================================

console.log('\n=== Nullish Coalescing (??) ===');
// Returns right side only if left is null OR undefined.
// Does NOT treat 0, '', false as "missing".

const port = null ?? 8080; // 8080 (null triggers fallback)
const timeout = undefined ?? 30; // 30
const retries = 0 ?? 3; // 0 (0 is NOT null/undefined!)
const name = '' ?? 'Anonymous'; // '' (empty string is NOT null/undefined!)

console.log('port    :', port);
console.log('timeout :', timeout);
console.log('retries :', retries); // 0 — correct! 0 is a valid retry count
console.log('name    :', name); // '' — correct! empty name is intentional

// vs || (OR) — treats ALL falsy values (0, '', false) as "missing":
console.log('\n?? vs ||:');
console.log(0 || 3); // 3 — WRONG for retry counts! 0 gets replaced
console.log(0 ?? 3); // 0 — CORRECT

// SRE Use: Config with valid falsy defaults.
// process.env.PORT ?? '3000' is better than process.env.PORT || '3000'
// because it won't accidentally replace port=0 with '3000'.

// =============================================================================
// OPTIONAL CHAINING (?.) — safe property access
// =============================================================================

console.log('\n=== Optional Chaining (?.) ===');
const deployment = {
  service: { name: 'api', replicas: 3 },
};
const rollback = null;

// Without optional chaining:
// console.log(rollback.service.name); // TypeError: Cannot read properties of null

// With optional chaining — returns undefined instead of throwing:
console.log(deployment?.service?.name); // 'api'
console.log(rollback?.service?.name); // undefined (no error!)
console.log(deployment?.service?.memory); // undefined (property doesn't exist)

// Combine with ?? for defaults:
const memory = deployment?.service?.memory ?? '512Mi';
console.log('memory:', memory); // '512Mi'

// Optional chaining with methods:
const maybeArray = null;
console.log(maybeArray?.map((x) => x)); // undefined (no error)

// Optional chaining with dynamic keys:
const key = 'replicas';
console.log(deployment?.service?.[key]); // 3

// =============================================================================
// LOGICAL ASSIGNMENT OPERATORS (ES2021)
// =============================================================================

console.log('\n=== Logical Assignment ===');

// &&= — assign only if LEFT is truthy
let activeServer = 'web-01';
activeServer &&= 'web-02'; // web-01 is truthy → assigns 'web-02'
console.log('&&= truthy left:', activeServer); // 'web-02'

let noServer = null;
noServer &&= 'web-02'; // null is falsy → does NOT assign
console.log('&&= falsy left:', noServer); // still null

// ||= — assign only if LEFT is falsy
let config1 = null;
config1 ||= { host: 'localhost' }; // null is falsy → assigns
console.log('||= falsy left:', config1); // { host: 'localhost' }

let config2 = { host: 'prod' };
config2 ||= { host: 'localhost' }; // object is truthy → does NOT assign
console.log('||= truthy left:', config2); // { host: 'prod' }

// ??= — assign only if LEFT is null or undefined (nullish)
let timeout2 = null;
timeout2 ??= 30; // null → assigns
console.log('??= null:', timeout2); // 30

let timeout3 = 0;
timeout3 ??= 30; // 0 is NOT null/undefined → does NOT assign
console.log('??= zero:', timeout3); // 0 — correct!

// =============================================================================
// ARITHMETIC OPERATORS
// =============================================================================

console.log('\n=== Arithmetic ===');
console.log(10 + 3); // 13
console.log(10 - 3); // 7
console.log(10 * 3); // 30
console.log(10 / 3); // 3.3333...
console.log(10 % 3); // 1  (remainder/modulo)
console.log(10 ** 3); // 1000 (exponentiation)

// % is useful: check if number is even: n % 2 === 0
// SRE use: round-robin load balancing: serverIndex = requestId % serverCount

// =============================================================================
// CONTROL FLOW
// =============================================================================

console.log('\n=== if / else if / else ===');
const statusCode = 503;

if (statusCode >= 200 && statusCode < 300) {
  console.log('Success');
} else if (statusCode >= 400 && statusCode < 500) {
  console.log('Client error');
} else if (statusCode >= 500) {
  console.log('Server error — page the on-call!');
} else {
  console.log('Redirect or other');
}

// Ternary operator — one-liner if/else for simple cases:
const message = statusCode === 200 ? 'OK' : 'Not OK';
console.log('ternary:', message);

// Nested ternary — avoid (hard to read):
// const category = code < 300 ? 'success' : code < 400 ? 'redirect' : 'error';

// =============================================================================
// SWITCH
// =============================================================================

console.log('\n=== switch ===');
const env = 'staging';

switch (env) {
  case 'prod':
    console.log('Production — careful!');
    break; // IMPORTANT: break prevents fallthrough
  case 'staging':
    console.log('Staging environment');
    break;
  case 'dev':
  case 'local': // multiple cases, same handler (intentional fallthrough)
    console.log('Development environment');
    break;
  default:
    console.log('Unknown environment');
}

// =============================================================================
// LOOPS
// =============================================================================

console.log('\n=== Loops ===');
const services = ['api', 'worker', 'cron'];

// for...of — iterates VALUES. Use for arrays.
for (const service of services) {
  console.log('service:', service);
}

// for...in — iterates KEYS. Use for objects. Avoid on arrays.
const stats = { cpu: 80, memory: 65, disk: 45 };
for (const key in stats) {
  console.log(`  ${key}: ${stats[key]}%`);
}

// Classic for loop — when you need the index:
for (let i = 0; i < services.length; i++) {
  console.log(`  [${i}] ${services[i]}`);
}

// while:
let attempts = 0;
while (attempts < 3) {
  console.log('  attempt:', attempts + 1);
  attempts++;
}

// for...of with index (using entries()):
for (const [i, svc] of services.entries()) {
  console.log(`  ${i}: ${svc}`);
}

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Forgetting break in switch
//   Without break, execution falls through to the next case.
//   Intentional fallthrough is OK but must be commented.
//
// PITFALL 2: == coercion
//   null == 0 → false. null == undefined → true. Just use ===.
//
// PITFALL 3: Using || for default values when 0 or '' are valid
//   Use ?? instead of || for null/undefined defaults.
//
// PITFALL 4: for...in on arrays
//   for (const i in arr) gives you string keys "0", "1", "2"
//   and also any enumerable properties added to Array.prototype.
//   Use for...of instead.
