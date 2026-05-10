/**
 * Phase 1 — Lesson 17: Symbols & Tagged Template Literals
 * Docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol
 *
 * Run: node src/06-advanced/06-symbols-tagged-templates.js
 */

// =============================================================================
// SYMBOLS
// =============================================================================

console.log('=== 1. Symbols ===');

// Symbols are unique, immutable identifiers.
const sym1 = Symbol('description');
const sym2 = Symbol('description');
console.log(sym1 === sym2); // false — ALWAYS unique!
console.log(sym1.description); // 'description'
console.log(typeof sym1); // 'symbol'

// Use case 1: Unique object keys that don't collide
const ID = Symbol('id');
const CREATED_AT = Symbol('createdAt');

const user = {
  name: 'Alice',
  [ID]: 42,
  [CREATED_AT]: new Date(),
};

console.log(user.name); // Alice
console.log(user[ID]); // 42
console.log(Object.keys(user)); // ['name'] — symbols are NOT enumerable
console.log(Object.getOwnPropertySymbols(user)); // [Symbol(id), Symbol(createdAt)]

// Use case 2: Well-known Symbols — customize built-in behavior
// Symbol.iterator — make object iterable:
class Range {
  constructor(start, end) {
    this.start = start;
    this.end = end;
  }

  [Symbol.iterator]() {
    let current = this.start;
    const end = this.end;
    return {
      next() {
        return current <= end
          ? { value: current++, done: false }
          : { value: undefined, done: true };
      },
    };
  }
}

const portRange = new Range(8080, 8085);
console.log([...portRange]); // [8080, 8081, 8082, 8083, 8084, 8085]
for (const port of portRange) process.stdout.write(port + ' ');
console.log();

// Symbol.toPrimitive — custom type conversion:
class Version {
  constructor(major, minor, patch) {
    this.major = major;
    this.minor = minor;
    this.patch = patch;
  }

  [Symbol.toPrimitive](hint) {
    if (hint === 'number') return this.major * 10000 + this.minor * 100 + this.patch;
    if (hint === 'string') return `${this.major}.${this.minor}.${this.patch}`;
    return `v${this.major}.${this.minor}.${this.patch}`;
  }
}

const v = new Version(2, 1, 3);
console.log(`Version: ${v}`); // Version: 2.1.3 (string hint)
console.log(+v); // 20103 (number hint)
console.log(v > new Version(2, 0, 0)); // true (comparison uses number)

// Symbol.hasInstance — custom instanceof:
class Even {
  static [Symbol.hasInstance](value) {
    return Number.isInteger(value) && value % 2 === 0;
  }
}
console.log(4 instanceof Even); // true
console.log(5 instanceof Even); // false

// =============================================================================
// TAGGED TEMPLATE LITERALS
// =============================================================================

console.log('\n=== 2. Tagged Template Literals ===');

// A tagged template calls a function with the template parts and values.
// Syntax: tag`string ${expression} string`
// The tag function receives: (strings, ...values)
//   strings — array of literal string parts
//   values  — the interpolated expressions

// Use case 1: Safe SQL query builder (prevent SQL injection)
function sql(strings, ...values) {
  const query = strings.reduce((result, str, i) => {
    const value = values[i - 1];
    // Parameterize the values instead of interpolating directly:
    return result + (i > 0 ? `$${i}` : '') + str;
  }, '');
  return { query: query.trim(), params: values };
}

const tableName = 'deployments'; // would be dangerous to interpolate directly
const env = 'prod';
const limit = 10;

// Safe — values become parameters, not string concatenation:
const q = sql`SELECT * FROM ${tableName} WHERE env = ${env} LIMIT ${limit}`;
console.log('Query:', q.query);
console.log('Params:', q.params);

// Use case 2: Highlighted logging
function highlight(strings, ...values) {
  return strings.reduce((result, str, i) => {
    const value = i < values.length ? `\x1b[33m${values[i]}\x1b[0m` : '';
    return result + value + str;
  }, '');
}

const server = 'web-01';
const cpu = 95;
console.log(highlight`Server ${server} has CPU at ${cpu}%`);

// Use case 3: HTML escaping
function escapeHtml(strings, ...values) {
  const escape = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  return strings.reduce((html, str, i) => {
    return html + (i < values.length ? escape(values[i]) : '') + str;
  }, '');
}

const userInput = '<script>alert("XSS")</script>';
const safeHtml = escapeHtml`<div class="message">${userInput}</div>`;
console.log('Safe HTML:', safeHtml);

// Use case 4: String.raw — suppress escape sequences (built-in tag)
const path = String.raw`C:\Users\Name\Documents\file.txt`;
console.log(path); // C:\Users\Name\Documents\file.txt (backslashes preserved)

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Symbol.for() vs Symbol() — global vs local registry
//   Symbol('id') === Symbol('id')        → false (always unique)
//   Symbol.for('id') === Symbol.for('id') → true (global registry lookup)
//   Use Symbol.for() when you need the same symbol across modules.
//
// PITFALL 2: JSON.stringify ignores symbol properties
//   JSON.stringify({ [Symbol('key')]: 'value', name: 'Alice' }) → '{"name":"Alice"}'
//   Symbols are not serializable via JSON.
//
// PITFALL 3: Tagged templates receive n+1 strings for n values
//   tag`a ${1} b ${2} c` → strings = ['a ', ' b ', ' c'], values = [1, 2]
//   strings.length is always values.length + 1
