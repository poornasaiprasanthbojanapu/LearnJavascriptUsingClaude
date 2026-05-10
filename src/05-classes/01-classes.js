/**
 * Phase 1 — Lesson 11: Classes & OOP
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes
 *
 * Run: node src/05-classes/01-classes.js
 */

// =============================================================================
// CONCEPT: Classes
// =============================================================================
//
// Classes are blueprints for creating objects with shared structure and behavior.
//
// SRE Analogy: A class is like a Helm chart template.
// Each instance is a deployed release with its own values.

// =============================================================================
// BASIC CLASS SYNTAX
// =============================================================================

console.log('=== 1. Basic Class ===');

class Server {
  // Constructor — runs when you do 'new Server(...)'
  constructor(name, host, port) {
    this.name = name;
    this.host = host;
    this.port = port;
    this.healthy = true;
    this.startedAt = new Date();
  }

  // Instance method
  getAddress() {
    return `${this.host}:${this.port}`;
  }

  // Instance method with 'this'
  describe() {
    const uptime = Math.floor((Date.now() - this.startedAt) / 1000);
    return `${this.name} at ${this.getAddress()} — ${this.healthy ? '✓' : '✗'} uptime: ${uptime}s`;
  }

  // Method that mutates state
  setHealthy(status) {
    this.healthy = status;
  }

  // Static method — called on the CLASS, not an instance
  static fromUrl(url) {
    const parsed = new URL(url);
    return new Server(parsed.hostname, parsed.hostname, parseInt(parsed.port) || 80);
  }

  // Static property
  static DEFAULT_PORT = 8080;
}

const api = new Server('api-server', 'api.example.com', 443);
const worker = new Server('worker-01', 'worker.internal', 9000);

console.log(api.describe());
console.log(worker.getAddress());
console.log('Default port:', Server.DEFAULT_PORT); // static — on class, not instance

// Factory method:
const proxy = Server.fromUrl('http://proxy.example.com:3128');
console.log(proxy.getAddress());

// =============================================================================
// PRIVATE FIELDS (#) — truly private, not accessible outside the class
// =============================================================================

console.log('\n=== 2. Private Fields ===');

class Database {
  #connectionString; // private field — only accessible inside the class
  #pool = [];
  #maxConnections;

  constructor(connectionString, maxConnections = 10) {
    this.#connectionString = connectionString;
    this.#maxConnections = maxConnections;
  }

  connect() {
    if (this.#pool.length >= this.#maxConnections) {
      throw new Error('Connection pool exhausted');
    }
    const conn = { id: this.#pool.length + 1, string: this.#connectionString };
    this.#pool.push(conn);
    return conn.id;
  }

  getPoolSize() {
    return this.#pool.length; // can expose pool size without exposing the pool
  }

  // Static private:
  static #instanceCount = 0;
  static getInstanceCount() {
    return Database.#instanceCount;
  }
}

const db = new Database('postgresql://localhost:5432/mydb');
const connId = db.connect();
console.log('Connection ID:', connId);
console.log('Pool size:', db.getPoolSize());
// console.log(db.#connectionString); // SyntaxError — truly private!

// =============================================================================
// INHERITANCE
// =============================================================================

console.log('\n=== 3. Inheritance ===');

class Service extends Server {
  #replicas;

  constructor(name, host, port, replicas = 2) {
    super(name, host, port); // must call super() first in subclass constructor
    this.#replicas = replicas;
    this.version = '1.0.0';
  }

  // Override parent method:
  describe() {
    const base = super.describe(); // call parent's describe()
    return `${base} [${this.#replicas} replicas, v${this.version}]`;
  }

  scaleUp() {
    this.#replicas++;
    console.log(`${this.name}: scaled to ${this.#replicas} replicas`);
  }
}

const svc = new Service('payment-api', 'payments.internal', 8080, 3);
console.log(svc.describe());
svc.scaleUp();

// instanceof checks:
console.log('svc instanceof Service:', svc instanceof Service); // true
console.log('svc instanceof Server:', svc instanceof Server); // true — inheritance chain

// =============================================================================
// GETTERS AND SETTERS
// =============================================================================

console.log('\n=== 4. Getters and Setters ===');

class ServiceConfig {
  #port;
  #host;

  constructor(host, port) {
    this.#host = host;
    this.#port = port;
  }

  // Getter — accessed like a property, not a method call
  get endpoint() {
    return `https://${this.#host}:${this.#port}`;
  }

  // Getter for computed value:
  get isHttps() {
    return this.#port === 443;
  }

  // Setter — with validation
  set port(value) {
    if (value < 1 || value > 65535) throw new RangeError(`Invalid port: ${value}`);
    this.#port = value;
  }

  get port() {
    return this.#port;
  }
}

const cfg = new ServiceConfig('api.example.com', 443);
console.log(cfg.endpoint); // https://api.example.com:443 — no ()
console.log(cfg.isHttps); // true
cfg.port = 8080; // uses setter
console.log(cfg.endpoint); // https://api.example.com:8080

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Forgetting 'super()' in a subclass constructor
//   If your class extends another, super() MUST be the first statement.
//   Otherwise: ReferenceError: Must call super constructor before accessing 'this'
//
// PITFALL 2: Method binding in callbacks
//   const fn = instance.method; fn(); // 'this' is undefined
//   Fix: const fn = instance.method.bind(instance);
//   Or: const fn = () => instance.method();
//   Or in constructor: this.method = this.method.bind(this);
//
// PITFALL 3: Private fields vs convention
//   Old convention: _name (just a naming convention, still public)
//   Modern: #name (truly private, inaccessible outside class)
//   Use # for actual privacy.
