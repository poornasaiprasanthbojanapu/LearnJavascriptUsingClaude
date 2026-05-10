/**
 * Phase 1 — Lesson 4: Functions
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions
 *
 * Run: node src/03-functions/01-functions.js
 */

// =============================================================================
// THREE WAYS TO DEFINE A FUNCTION
// =============================================================================

console.log('=== Function Declaration ===');
// Hoisted — can be called BEFORE the definition in the file.
console.log(double(5)); // works even though double is defined below!

function double(n) {
  return n * 2;
}

console.log(double(10)); // 20

// =============================================================================

console.log('\n=== Function Expression ===');
// NOT hoisted — only available after this line.
// console.log(triple(5)); // ReferenceError if uncommented

const triple = function (n) {
  return n * 3;
};
console.log(triple(10)); // 30

// Named function expression (name is only available inside the function):
const factorial = function fact(n) {
  return n <= 1 ? 1 : n * fact(n - 1); // 'fact' is self-reference inside only
};
console.log(factorial(5)); // 120

// =============================================================================

console.log('\n=== Arrow Functions ===');
// Shorter syntax. Behavior difference: 'this' is lexically inherited (covered later).

const add = (a, b) => a + b; // implicit return for single expression
const square = (n) => n * n; // single param — parens optional
const greet = (name) => `Hello, ${name}`; // single param, no parens (but always use parens for clarity)
const noOp = () => {}; // no params, no return

console.log(add(3, 4)); // 7
console.log(square(5)); // 25
console.log(greet('Alice'));

// Arrow with block body — must use explicit return:
const clamp = (val, min, max) => {
  if (val < min) return min;
  if (val > max) return max;
  return val;
};
console.log(clamp(150, 0, 100)); // 100

// =============================================================================
// DEFAULT PARAMETERS
// =============================================================================

console.log('\n=== Default Parameters ===');

function retry(fn, attempts = 3, delay = 1000) {
  console.log(`Will retry up to ${attempts} times with ${delay}ms delay`);
}

retry(() => {}); // uses defaults: 3 attempts, 1000ms
retry(() => {}, 5); // 5 attempts, 1000ms default
retry(() => {}, 5, 500); // 5 attempts, 500ms

// Defaults can reference earlier params:
function createUrl(host, port = 443, protocol = port === 443 ? 'https' : 'http') {
  return `${protocol}://${host}:${port}`;
}
console.log(createUrl('example.com')); // https://example.com:443
console.log(createUrl('example.com', 80)); // http://example.com:80

// =============================================================================
// REST PARAMETERS (...args)
// =============================================================================

console.log('\n=== Rest Parameters ===');

// Collect remaining arguments into an array:
function sum(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}
console.log(sum(1, 2, 3, 4, 5)); // 15

// Mix fixed params and rest:
function logEvent(level, ...messages) {
  console.log(`[${level.toUpperCase()}]`, ...messages);
}
logEvent('info', 'Server started', 'on port 8080');
logEvent('error', 'Connection refused', 'retrying...');

// =============================================================================
// SPREAD OPERATOR (...)
// =============================================================================

console.log('\n=== Spread Operator ===');

// Spread array into function arguments:
const values = [1, 2, 3, 4, 5];
console.log(Math.max(...values)); // 5

// Spread to combine arrays:
const primary = ['web-01', 'web-02'];
const backup = ['web-03', 'web-04'];
const all = [...primary, ...backup];
console.log(all);

// Spread to clone/merge objects:
const defaults = { retries: 3, timeout: 30, ssl: true };
const override = { timeout: 60, debug: false };
const finalConfig = { ...defaults, ...override }; // later keys win
console.log(finalConfig); // { retries: 3, timeout: 60, ssl: true, debug: false }

// =============================================================================
// FIRST-CLASS FUNCTIONS — functions as values
// =============================================================================

console.log('\n=== First-Class Functions ===');

// Functions can be stored in variables:
const operations = {
  add: (a, b) => a + b,
  subtract: (a, b) => a - b,
  multiply: (a, b) => a * b,
};

// Functions can be passed as arguments (callbacks):
function applyOperation(a, b, operation) {
  return operation(a, b);
}

console.log(applyOperation(10, 5, operations.add)); // 15
console.log(applyOperation(10, 5, operations.subtract)); // 5
console.log(applyOperation(10, 5, operations.multiply)); // 50

// Functions can be returned from other functions (factory pattern):
function createMultiplier(factor) {
  return (n) => n * factor; // returns a function
}

const double2 = createMultiplier(2);
const triple2 = createMultiplier(3);
console.log(double2(7)); // 14
console.log(triple2(7)); // 21

// =============================================================================
// HIGHER-ORDER FUNCTIONS — functions that take or return functions
// =============================================================================

console.log('\n=== Higher-Order Functions ===');

// map, filter, reduce are the classics:
const servers = [
  { name: 'web-01', cpu: 80 },
  { name: 'web-02', cpu: 45 },
  { name: 'web-03', cpu: 92 },
  { name: 'web-04', cpu: 30 },
];

// map: transform each item
const names = servers.map((s) => s.name);
console.log('names:', names);

// filter: keep matching items
const overloaded = servers.filter((s) => s.cpu > 75);
console.log(
  'overloaded:',
  overloaded.map((s) => s.name)
);

// reduce: accumulate to a single value
const avgCpu = servers.reduce((sum, s) => sum + s.cpu, 0) / servers.length;
console.log('avg CPU:', avgCpu);

// Chaining HOFs:
const criticalServers = servers
  .filter((s) => s.cpu > 70)
  .map((s) => `${s.name} (${s.cpu}%)`)
  .join(', ');
console.log('critical:', criticalServers);

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Arrow functions and 'this'
//   Arrow functions do NOT have their own 'this' — covered in 03-this-binding.js
//   Don't use arrow functions as object methods if you need 'this'.
//
// PITFALL 2: Default parameter evaluation
//   Default values are evaluated at call time, not definition time:
//   function log(msg, time = new Date()) { ... } — new Date() is called fresh each time
//
// PITFALL 3: Rest parameter must be last
//   function f(a, ...rest, b) {} // SyntaxError — rest must be final param
//
// PITFALL 4: Spread vs rest confusion
//   function f(...args) {}  — REST: collects arguments INTO an array
//   f(...array)             — SPREAD: expands array into arguments
