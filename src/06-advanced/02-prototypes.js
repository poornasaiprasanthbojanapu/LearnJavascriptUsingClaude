/**
 * Phase 1 — Lesson 13: Prototype Chain
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain
 *
 * Run: node src/06-advanced/02-prototypes.js
 *
 * Understanding prototypes is critical for debugging JS and understanding HOW
 * classes work under the hood. Classes are syntactic sugar over prototypes.
 */

// =============================================================================
// CONCEPT: Every object has a prototype
// =============================================================================
//
// Every JS object has a hidden [[Prototype]] link to another object.
// When you access a property, JS looks:
//   1. On the object itself
//   2. On its prototype
//   3. On the prototype's prototype
//   4. ... until null (end of chain)
//
// SRE Analogy: Prototype chain is like config file inheritance:
//   service.yml → defaults.yml → base.yml → null
//   Look in service.yml first; if not found, check defaults.yml, then base.yml.

console.log('=== 1. Prototype Basics ===');

const animal = {
  breathe() {
    return `${this.name} breathes`;
  },
};

const dog = {
  name: 'Rex',
  bark() {
    return 'Woof!';
  },
};

// Set dog's prototype to animal (dog inherits from animal):
Object.setPrototypeOf(dog, animal);

console.log(dog.bark()); // own method ✓
console.log(dog.breathe()); // inherited from animal prototype ✓
console.log(dog.toString()); // inherited from Object.prototype ✓

// Check the chain:
console.log(Object.getPrototypeOf(dog) === animal); // true
console.log(Object.getPrototypeOf(animal) === Object.prototype); // true
console.log(Object.getPrototypeOf(Object.prototype)); // null — end of chain

// hasOwnProperty — is it on THIS object or inherited?
console.log(dog.hasOwnProperty('bark')); // true — own
console.log(dog.hasOwnProperty('breathe')); // false — inherited

// =============================================================================
// DEMO 2: Constructor Functions (pre-class syntax)
// =============================================================================

console.log('\n=== 2. Constructor Functions ===');

// Before ES6 classes, this is how you created "classes" in JS:
function Server(name, host) {
  // 'this' is the new object being created
  this.name = name;
  this.host = host;
}

// Methods go on the PROTOTYPE (shared by all instances):
Server.prototype.describe = function () {
  return `${this.name} at ${this.host}`;
};

Server.prototype.ping = function () {
  return `Pinging ${this.host}...`;
};

const s1 = new Server('web-01', 'web-01.example.com');
const s2 = new Server('web-02', 'web-02.example.com');

console.log(s1.describe()); // web-01 at web-01.example.com
console.log(s2.ping()); // Pinging web-02.example.com...

// Both share the SAME prototype object (memory-efficient):
console.log(s1.describe === s2.describe); // true — same function reference!
console.log(s1.name === s2.name); // false — own properties are separate

// ES6 class syntax compiles to exactly this prototype setup:
class ServerClass {
  constructor(name, host) {
    this.name = name;
    this.host = host;
  }
  describe() {
    return `${this.name} at ${this.host}`;
  }
}
// ServerClass.prototype.describe is the same pattern as above

// =============================================================================
// DEMO 3: Prototype chain lookup visualization
// =============================================================================

console.log('\n=== 3. Chain Lookup ===');

class Animal {
  constructor(name) {
    this.name = name;
  }
  speak() {
    return `${this.name} makes a sound`;
  }
}

class Dog extends Animal {
  speak() {
    return `${this.name} barks`;
  }
}

class Labrador extends Dog {
  fetch() {
    return `${this.name} fetches!`;
  }
}

const lab = new Labrador('Buddy');

// Property lookup order:
// 1. lab (own properties: name)
// 2. Labrador.prototype (own methods: fetch)
// 3. Dog.prototype (own methods: speak — found here, STOPS)
// 4. Animal.prototype (speak would be here if not overridden)
// 5. Object.prototype (toString, hasOwnProperty, etc.)
// 6. null — end

console.log(lab.fetch()); // own prototype method
console.log(lab.speak()); // Dog.prototype (overrides Animal.prototype)

// Explicitly call a parent's method with super (in class) or:
console.log(Animal.prototype.speak.call(lab)); // force Animal's speak

// =============================================================================
// DEMO 4: Object.create — create with specific prototype
// =============================================================================

console.log('\n=== 4. Object.create ===');

const serverProto = {
  getStatus() {
    return `${this.name}: ${this.status}`;
  },
  setStatus(s) {
    this.status = s;
  },
};

// Create object with serverProto as its prototype:
const myServer = Object.create(serverProto);
myServer.name = 'api-01';
myServer.status = 'healthy';

console.log(myServer.getStatus()); // api-01: healthy
console.log(Object.getPrototypeOf(myServer) === serverProto); // true

// Object.create(null) — object with NO prototype (pure dictionary):
const safeMap = Object.create(null);
safeMap.key = 'value';
// safeMap.toString → undefined (no Object.prototype inheritance)
// Useful for creating hash maps that won't have property collisions with built-in methods

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Mutating Object.prototype
//   Object.prototype.myMethod = function() {}; // NEVER do this!
//   This pollutes EVERY object in the application.
//
// PITFALL 2: for...in includes prototype properties
//   for (const key in obj) { ... } — iterates own AND inherited enumerable props
//   Filter: if (obj.hasOwnProperty(key)) — or use for...of with Object.keys()
//
// PITFALL 3: Relying on __proto__
//   obj.__proto__ is non-standard (though supported).
//   Use Object.getPrototypeOf(obj) and Object.setPrototypeOf(obj, proto) instead.
