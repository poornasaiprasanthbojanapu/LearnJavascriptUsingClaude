/**
 * Phase 1 Exercises — Variables, Types & Operators
 * Run: node exercises/02-types/exercise-01.js
 */

// EXERCISE 1: Fix the variable declarations
// Replace each 'var' with the appropriate 'let' or 'const':
var maxRetries = 3; // never changes → use const
var currentAttempt = 0; // changes in loop → use let
var config = { host: 'localhost' }; // object reference never changes → use const

// EXERCISE 2: Fix the loop bug (var vs let)
// This prints 3,3,3 — fix it to print 0,1,2:
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('Bug:', i), 0);
}
// Hint: change var to let

// EXERCISE 3: Use nullish coalescing correctly
const userPort = null;
const defaultPort = 0;
// What does this return? Fix to use ?? so 0 is preserved:
const port = userPort || defaultPort; // BUG: returns 0 because 0 is falsy
console.log('Port (buggy):', port);

// EXERCISE 4: Write a safe config reader
// Given possibly-null nested object, safely access deep properties:
const serverConfig = null;
// Without optional chaining this throws. Fix it:
// const host = serverConfig.server.host; // TypeError!
const host = serverConfig?.server?.host ?? 'localhost';
console.log('Host:', host);

// EXERCISE 5: Type coercion quiz
// Predict the output BEFORE running. Then verify.
console.log('1' + 2); // ?
console.log('5' - 2); // ?
console.log(true + true); // ?
console.log(null + 1); // ?
console.log(undefined + 1); // ?
console.log([] + []); // ?
console.log([] + {}); // ?
// Why does each behave this way? See: 02-primitives.js
