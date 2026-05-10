/**
 * CJS example — CommonJS module system (the original Node.js format).
 * Uses .cjs extension so Node.js treats it as CJS even in a "type": "module" project.
 */

// Named exports via module.exports object
function add(a, b) {
  return a + b;
}

function multiply(a, b) {
  return a * b;
}

const PI = 3.14159;

// CJS has no "default export" concept — everything goes on module.exports
module.exports = {
  add,
  multiply,
  PI,
  // Simulating a "default" by convention
  default: function square(x) {
    return x * x;
  },
};
