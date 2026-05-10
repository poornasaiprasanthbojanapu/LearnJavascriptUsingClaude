/**
 * Phase 1 — Lesson 5: 'this' Binding
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this
 *
 * Run: node src/03-functions/02-this-binding.js
 *
 * 'this' is the single most confusing concept in JavaScript.
 * The rule: 'this' depends on HOW a function is called, not WHERE it's defined.
 * (Except for arrow functions — they use the 'this' from where they're DEFINED.)
 */

// =============================================================================
// RULE 1: Regular function — 'this' is the CALLER object
// =============================================================================

console.log('=== Regular Function this ===');

const server = {
  name: 'web-01',
  status: 'healthy',
  describe() {
    // 'this' = the object that called the method (server)
    console.log(`${this.name} is ${this.status}`);
  },
};

server.describe(); // "web-01 is healthy" ✓

// But if you extract the method, 'this' is lost:
const describe = server.describe;
// describe(); // TypeError in strict mode — 'this' is undefined
//              // In non-strict mode — 'this' would be the global object

// =============================================================================
// RULE 2: Arrow function — 'this' is LEXICALLY inherited (from enclosing scope)
// =============================================================================

console.log('\n=== Arrow Function this ===');

const monitor = {
  interval: 5000,
  checks: ['cpu', 'memory', 'disk'],

  start() {
    // 'this' here = monitor (regular method)
    console.log(`Starting monitor every ${this.interval}ms`);

    // Arrow function inside: inherits 'this' from start() — still monitor
    this.checks.forEach((check) => {
      console.log(`  Checking ${check} on monitor (${this.interval}ms)`);
      // 'this.interval' works because arrow captures 'this' from start()
    });

    // If we used a regular function here:
    // this.checks.forEach(function(check) {
    //   console.log(this.interval); // undefined or error! 'this' is lost
    // });
  },
};

monitor.start();

// =============================================================================
// call() — invoke with explicit 'this' and individual args
// =============================================================================

console.log('\n=== call() ===');

function printServerInfo(port, protocol) {
  console.log(`${this.name} → ${protocol}://${this.host}:${port}`);
}

const prodServer = { name: 'prod-api', host: 'api.example.com' };
const devServer = { name: 'dev-api', host: 'localhost' };

printServerInfo.call(prodServer, 443, 'https'); // prod-api → https://api.example.com:443
printServerInfo.call(devServer, 3000, 'http'); // dev-api → http://localhost:3000

// =============================================================================
// apply() — same as call() but args in an array
// =============================================================================

console.log('\n=== apply() ===');

const args = [8080, 'http'];
printServerInfo.apply(prodServer, args); // same as call but spread from array

// Classic use: Math.max with an array (before spread operator):
const ports = [8080, 3000, 443, 9090];
console.log(Math.max.apply(null, ports)); // 9090
// Modern equivalent: Math.max(...ports)

// =============================================================================
// bind() — create a NEW function with 'this' permanently set
// =============================================================================

console.log('\n=== bind() ===');

function checkHealth() {
  return `${this.name}: ${this.healthy ? 'OK' : 'FAIL'}`;
}

const service = { name: 'payment-service', healthy: true };
const checkPayment = checkHealth.bind(service); // 'this' is locked to service

console.log(checkPayment()); // payment-service: OK
// Even if you reassign, 'this' stays bound:
const extracted = checkPayment;
console.log(extracted()); // payment-service: OK ← still works!

// Partial application with bind (pre-fill arguments):
function scale(factor, value) {
  return value * factor;
}
const double = scale.bind(null, 2); // first arg fixed as 2
const triple = scale.bind(null, 3);
console.log(double(10)); // 20
console.log(triple(10)); // 30

// =============================================================================
// CLASSES — 'this' in class methods
// =============================================================================

console.log('\n=== this in Classes ===');

class ServiceMonitor {
  constructor(name, interval) {
    this.name = name;
    this.interval = interval;
  }

  // Regular method — 'this' = the instance when called normally
  start() {
    console.log(`${this.name} monitor started (every ${this.interval}ms)`);
  }

  // If you pass a method as a callback, 'this' is lost:
  startWithCallback() {
    // setTimeout(this.start, 100); // 'this' would be undefined
    setTimeout(() => this.start(), 100); // arrow function captures 'this' ✓
    // OR: setTimeout(this.start.bind(this), 100); // bind also works
  }
}

const apiMonitor = new ServiceMonitor('api', 5000);
apiMonitor.start();
apiMonitor.startWithCallback();

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Passing a method as a callback
//   button.addEventListener('click', obj.method); // 'this' inside method = button!
//   button.addEventListener('click', () => obj.method()); // use arrow wrapper ✓
//
// PITFALL 2: Arrow function as object method
//   const obj = { value: 42, getValue: () => this.value }; // 'this' is NOT obj
//   Arrow functions look up 'this' from the enclosing lexical scope at definition.
//   In module scope (ESM), 'this' is undefined at the top level.
//
// PITFALL 3: Chaining .bind() twice
//   const bound1 = fn.bind(obj1);
//   const bound2 = bound1.bind(obj2); // does NOT rebind — obj1 wins
//   First bind wins. You cannot rebind a bound function.
