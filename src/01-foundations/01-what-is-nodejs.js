/**
 * Phase 0 — Lesson 1: What is Node.js?
 * Docs: https://nodejs.org/en/docs/
 *
 * Run: node src/01-foundations/01-what-is-nodejs.js
 */

// =============================================================================
// CONCEPT: What is Node.js?
// =============================================================================
//
// Node.js is a JavaScript RUNTIME — it lets you run JavaScript outside
// the browser, directly on your machine or server.
//
// SRE/DevOps Analogy:
//   Think of a monitoring agent that fires alerts and immediately checks the
//   next metric — it never BLOCKS waiting for one result before moving on.
//   That "non-blocking" behavior is the core of Node.js.
//
// Three key components:
//   1. V8 Engine       — Google's JS engine (same one in Chrome). Compiles
//                        JS directly to native machine code. Extremely fast.
//   2. libuv           — A C library that handles file I/O, networking, and
//                        timers asynchronously using the OS's async primitives.
//   3. Node.js APIs    — Built-in modules: fs, http, path, os, child_process…
//
// Why it matters for DevOps:
//   - GitHub Actions are written in JS/TS (@actions/core, @actions/github)
//   - npm ecosystem has millions of packages for every automation need
//   - One language (JS/TS) runs scripts, build tools, and CI/CD pipelines
//   - Non-blocking I/O lets you fire 100 API calls concurrently without threads

import { readFile } from 'node:fs';
import os from 'node:os';

// =============================================================================
// DEMO 1: The Event Loop — priority order of async work
// =============================================================================
//
// The Event Loop processes work in this priority order each "tick":
//
//   1. Synchronous code (call stack)
//   2. Microtasks — Promises (.then/.catch) AND process.nextTick()
//   3. Timer callbacks (setTimeout/setInterval)  ← macrotask queue
//   4. I/O callbacks (readFile, network, etc.)   ← macrotask queue
//
// KEY NUANCE — ESM vs CJS ordering within microtasks:
//
//   CJS (.cjs / node -e "..."):
//     sync → nextTick → Promise microtasks → macrotasks
//
//   ESM (.js with "type":"module" / --input-type=module):
//     sync → Promise microtasks → nextTick → macrotasks
//
//   This file runs as ESM (package.json has "type":"module"), so Promise
//   microtasks fire BEFORE process.nextTick here. This is a real difference
//   that tripped up many Node.js developers when ESM was introduced.
//
// SRE Analogy:
//   Sync code   = work in hand right now (nothing else runs until done)
//   Microtasks  = urgent pages — clear ALL of them before next regular ticket
//   Macrotasks  = regular ticket queue (setTimeout, I/O callbacks)

console.log('=== 1. Event Loop Priority Order (ESM mode) ===');
console.log('[sync]     call stack — runs first, always');

setTimeout(() => {
  console.log('[macro]    setTimeout — runs after ALL microtasks are drained');
}, 0);

Promise.resolve().then(() => {
  console.log('[micro]    Promise.resolve — in ESM: fires before nextTick');
});

process.nextTick(() => {
  console.log('[nextTick] process.nextTick — in ESM: fires after Promises');
});

// Actual output in ESM (this file):
// [sync]     call stack — runs first, always
// [micro]    Promise.resolve — in ESM: fires before nextTick
// [nextTick] process.nextTick — in ESM: fires after Promises
// [macro]    setTimeout — runs after ALL microtasks are drained
//
// Bottom line: both nextTick and Promises are "microtask-level" — they both
// run before setTimeout. For DevOps scripts, the exact nextTick/Promise order
// rarely matters. What matters: async callbacks always run after sync code.

// =============================================================================
// DEMO 2: Process information — useful in every DevOps script
// =============================================================================

console.log('\n=== 2. Process Information ===');
console.log('Node.js version :', process.version);
console.log('Platform        :', process.platform); // darwin | linux | win32
console.log('Architecture    :', process.arch); // x64 | arm64
console.log('Working dir     :', process.cwd());
console.log('Script URL      :', import.meta.url); // ESM equivalent of __filename
console.log('Free memory     :', Math.round(os.freemem() / 1024 / 1024), 'MB');
console.log('Total memory    :', Math.round(os.totalmem() / 1024 / 1024), 'MB');
console.log('CPU cores       :', os.cpus().length);

// =============================================================================
// DEMO 3: Non-blocking I/O — the core idea
// =============================================================================
//
// Blocking (what shell scripts do):
//   read file → wait → continue          (one thing at a time)
//
// Non-blocking (what Node.js does):
//   register callback → continue → callback fires when OS is done
//
// SRE Analogy:
//   Blocking  = calling a support line, waiting on hold for each ticket.
//   Non-blocking = submitting all tickets via email and handling responses
//                  as they come in. Same work, far less wall-clock time.

console.log('\n=== 3. Non-blocking I/O Demo ===');
console.log('BEFORE readFile — this prints immediately');

readFile('/etc/hosts', 'utf8', (err, data) => {
  if (err) {
    console.log('  readFile error:', err.message);
    return;
  }
  const lineCount = data.split('\n').length;
  console.log(`  readFile done — /etc/hosts has ${lineCount} lines`);
});

console.log('AFTER readFile  — this prints BEFORE the file read completes!');
//
// Rule: sync → nextTick → microtasks (Promises) → macrotasks (setTimeout, I/O)
// setTimeout(fn, 0) does NOT mean "immediately". It fires after ALL microtasks.

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Blocking the event loop
//   BAD:  const result = execSync('curl https://api.example.com')
//         While waiting, Node.js cannot process ANY other events.
//   GOOD: exec('curl https://api.example.com', callback)
//         Node.js is free to do other work while the command runs.
//
// PITFALL 2: Assuming Node.js = browser JavaScript
//   No window, no document, no DOM. Instead: process, fs, http, os.
//
// PITFALL 3: Assuming setTimeout(fn, 0) is truly immediate
//   It fires AFTER all synchronous code and microtasks complete.

// =============================================================================
// TYPESCRIPT PARALLEL
// =============================================================================
//
// Node.js runtime concepts are identical in TypeScript. TypeScript adds
// static types but does NOT change event loop or I/O behavior.
//
// The only TypeScript-specific additions:
//   - import os from 'node:os'       → same, TS can infer types from @types/node
//   - process.version                → typed as string by @types/node
//   - readFile callback              → typed: (err: NodeJS.ErrnoException | null, data: string) => void
//
// See Phase 1 for TypeScript-specific syntax.

// =============================================================================
// PRACTICE EXERCISE (attempt before checking the answer)
// =============================================================================
//
// EXERCISE 1 — Predict the output order:
//
//   console.log('A');
//   setTimeout(() => console.log('B'), 0);
//   Promise.resolve().then(() => console.log('C'));
//   Promise.resolve().then(() => {
//     console.log('D');
//     setTimeout(() => console.log('E'), 0);
//   });
//   console.log('F');
//
//   Answer: A, F, C, D, B, E
//   Why: A+F are sync. C+D are microtasks (before any setTimeout).
//        D schedules E as a new macrotask. B then fires. E fires last.
//
// EXERCISE 2 — Write a script that prints:
//   - Your Node.js version
//   - Available system memory in GB (round to 2 decimal places)
//   - Number of logical CPU cores
//   - Your home directory path
//   Hint: os.homedir(), os.freemem(), os.cpus()
//   Solution: exercises/01-foundations/exercise-01.js
