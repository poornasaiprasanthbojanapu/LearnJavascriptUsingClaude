/**
 * Phase 1 — Lesson 1: Variables — var, let, const
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types
 *
 * Run: node src/02-types/01-variables.js
 */

// =============================================================================
// var — function-scoped, hoisted, re-declarable (AVOID in modern JS)
// =============================================================================

console.log('=== var ===');

// HOISTING: var declarations are moved to the top of their scope.
// The DECLARATION is hoisted, but not the ASSIGNMENT.
console.log('before var declaration:', typeof hoisted); // "undefined" (not ReferenceError)
var hoisted = 'I was hoisted';
console.log('after var declaration:', hoisted);

function varScope() {
  var x = 10;
  if (true) {
    var x = 20; // same variable! var is function-scoped, not block-scoped
    console.log('inside if:', x); // 20
  }
  console.log('outside if:', x); // 20 — var leaks out of the if block!
}
varScope();

// SRE Analogy: var is like a global config that gets silently overwritten.
// You think you changed a local variable but you clobbered the outer one.

// =============================================================================
// let — block-scoped, NOT hoisted (technically hoisted but in TDZ), NOT re-declarable
// =============================================================================

console.log('\n=== let ===');

function letScope() {
  let y = 10;
  if (true) {
    let y = 20; // DIFFERENT variable — block-scoped
    console.log('inside if:', y); // 20
  }
  console.log('outside if:', y); // 10 — unchanged!
}
letScope();

// Temporal Dead Zone (TDZ): let/const exist in the scope but cannot be
// accessed BEFORE their declaration line — you get a ReferenceError.
function tdz() {
  // console.log(z); // ReferenceError: Cannot access 'z' before initialization
  let z = 5;
  console.log('z after declaration:', z);
}
tdz();

// let CAN be reassigned (unlike const)
let count = 0;
count = count + 1;
count++; // shorthand
console.log('count:', count); // 2

// =============================================================================
// const — block-scoped, NOT re-assignable (but objects/arrays ARE mutable)
// =============================================================================

console.log('\n=== const ===');

const MAX_RETRIES = 3; // convention: UPPER_SNAKE_CASE for true constants
// MAX_RETRIES = 4; // TypeError: Assignment to constant variable

// CRITICAL DISTINCTION: const prevents RE-ASSIGNMENT, not MUTATION
const config = { host: 'localhost', port: 8080 };
config.port = 9090; // ALLOWED — mutating the object, not reassigning the variable
// config = {};    // TypeError — reassigning the reference is blocked
console.log('config:', config);

const servers = ['web-01', 'web-02'];
servers.push('web-03'); // ALLOWED
// servers = [];        // TypeError
console.log('servers:', servers);

// To truly freeze an object, use Object.freeze():
const frozen = Object.freeze({ env: 'prod', replicas: 3 });
// frozen.replicas = 10;  // Throws TypeError in strict mode (ESM is always strict)
//                          Silently fails in non-strict CJS mode
// Try it by uncommenting the line above — you'll see: TypeError: Cannot assign to read only property
console.log('frozen (unchanged):', frozen); // { env: 'prod', replicas: 3 }

// =============================================================================
// SCOPING RULES — the golden reference
// =============================================================================

console.log('\n=== Scope Demo ===');

// 1. Global scope — accessible everywhere
const GLOBAL = 'I am global';

function outer() {
  // 2. Function scope
  const inOuter = 'I am in outer';

  function inner() {
    // 3. Block scope inherits from parent (closure)
    const inInner = 'I am in inner';
    console.log(GLOBAL); // ✓ — accessible (global)
    console.log(inOuter); // ✓ — accessible (closure)
    console.log(inInner); // ✓ — accessible (local)
  }
  inner();
  // console.log(inInner); // ReferenceError — not accessible from outer
}
outer();

{
  // Block scope (plain block)
  let blockScoped = 'only inside this block';
  console.log('inside block:', blockScoped);
}
// console.log(blockScoped); // ReferenceError — not accessible outside block

// =============================================================================
// PRACTICAL DECISION GUIDE
// =============================================================================
//
// Use const  — when the binding won't change (most of the time)
// Use let    — when you need to reassign (loop counters, accumulation)
// Use var    — NEVER in new code. Only when maintaining legacy code.
//
// SRE Default: start with const. Change to let only when you hit a
// reassignment. Never reach for var.

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Thinking const makes objects immutable
//   const obj = {}; obj.key = 'value'; // WORKS! const ≠ immutable
//
// PITFALL 2: var in loops — classic bug
//   for (var i = 0; i < 3; i++) {
//     setTimeout(() => console.log(i), 0); // prints 3, 3, 3 — not 0, 1, 2!
//   }
//   for (let i = 0; i < 3; i++) {
//     setTimeout(() => console.log(i), 0); // prints 0, 1, 2 ✓
//   }
//
// PITFALL 3: Accessing let/const before declaration
//   console.log(x); // ReferenceError (TDZ)
//   let x = 5;

// =============================================================================
// PRACTICE EXERCISE
// =============================================================================
// See: exercises/02-types/exercise-01.js
