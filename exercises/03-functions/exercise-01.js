/**
 * Phase 1 Exercises — Functions, Arrays & Objects
 * Run: node exercises/03-functions/exercise-01.js
 */

// EXERCISE 1: Convert to arrow function and add default parameter
function greet(name, greeting) {
  if (greeting === undefined) greeting = 'Hello';
  return greeting + ', ' + name + '!';
}
// Rewrite as arrow function with default parameter:
// const greet = ...

// EXERCISE 2: Use array methods (no for loops allowed!)
const deployments = [
  { service: 'api', version: '2.1.0', cpu: 80, healthy: true },
  { service: 'worker', version: '1.8.3', cpu: 45, healthy: true },
  { service: 'cron', version: '2.1.0', cpu: 92, healthy: false },
  { service: 'cache', version: '3.0.0', cpu: 25, healthy: true },
];

// 2a: Get service names of all HEALTHY deployments:
const healthyNames = []; // TODO: use filter + map

// 2b: Get total CPU usage:
const totalCpu = 0; // TODO: use reduce

// 2c: Group deployments by version (output: { '2.1.0': [...], '1.8.3': [...], ... }):
const byVersion = {}; // TODO: use reduce

// 2d: Find the deployment with the highest CPU:
const maxCpu = null; // TODO: use reduce or sort

console.log('Healthy:', healthyNames);
console.log('Total CPU:', totalCpu);
console.log('By version:', byVersion);
console.log('Max CPU:', maxCpu?.service, maxCpu?.cpu);

// EXERCISE 3: Destructuring
const server = { host: 'prod.example.com', port: 443, ssl: true, region: 'us-east-1' };

// 3a: Destructure host and port with default values:
// const { host, port, timeout = 30 } = server;

// 3b: Destructure and rename 'host' to 'hostname':
// const { host: hostname } = server;

// 3c: Spread into a new object with ssl changed to false:
// const insecureServer = ...

// EXERCISE 4: Implement a memoize function from scratch:
function memoize(fn) {
  // TODO: use a Map to cache results
  // Key: JSON.stringify(args), Value: result
}

const expensiveSqrt = memoize((n) => {
  console.log('  computing sqrt of', n);
  return Math.sqrt(n);
});

console.log(expensiveSqrt(16)); // should compute
console.log(expensiveSqrt(16)); // should use cache
console.log(expensiveSqrt(25)); // should compute
