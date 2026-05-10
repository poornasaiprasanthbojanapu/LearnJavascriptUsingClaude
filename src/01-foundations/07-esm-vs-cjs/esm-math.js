/**
 * ESM example — Named and default exports
 * This file uses ES Module syntax (the modern standard).
 * It works because package.json has "type": "module".
 */

// Named export — export specific values by name
export function add(a, b) {
  return a + b;
}

export function multiply(a, b) {
  return a * b;
}

export const PI = 3.14159;

// Default export — one "main" thing this module exports
export default function square(x) {
  return x * x;
}
