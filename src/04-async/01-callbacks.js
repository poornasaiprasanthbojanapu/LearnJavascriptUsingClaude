/**
 * Phase 1 — Lesson 7: Callbacks & Callback Hell
 * Docs: https://developer.mozilla.org/en-US/docs/Glossary/Callback_function
 *
 * Run: node src/04-async/01-callbacks.js
 */

import { readFile, writeFile } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// =============================================================================
// CONCEPT: What is a callback?
// =============================================================================
//
// A callback is a function passed as an argument to another function,
// to be called when async work completes.
//
// SRE Analogy: You submit a support ticket (async operation).
// The callback is the "notify me when resolved" checkbox.
// You don't wait at your desk — you go do other work.
// When resolved, the callback fires (email notification).

// Node.js error-first callback convention:
//   callback(error, result)
//   - First argument: error (null if success)
//   - Second argument: result (undefined if error)

// =============================================================================
// DEMO 1: Simple callback
// =============================================================================

console.log('=== 1. Simple Callback ===');

function fetchServerStatus(server, callback) {
  // Simulating async work with setTimeout
  console.log(`Fetching status for ${server}...`);
  setTimeout(() => {
    // Simulate success or error
    if (server === 'down-server') {
      callback(new Error(`${server} is unreachable`), null);
    } else {
      callback(null, { server, status: 'healthy', uptime: 99.9 });
    }
  }, 100);
}

// Error-first callback pattern:
fetchServerStatus('web-01', (err, data) => {
  if (err) {
    console.error('Error:', err.message);
    return;
  }
  console.log('Status:', data);
});

fetchServerStatus('down-server', (err, data) => {
  if (err) {
    console.error('Error:', err.message);
    return;
  }
  console.log('Status:', data);
});

// =============================================================================
// DEMO 2: Callback Hell — the problem that Promises solve
// =============================================================================

console.log('\n=== 2. Callback Hell (the problem) ===');

// Read config → validate → fetch data → write result
// Each step depends on the previous → nesting grows

function readConfig(callback) {
  setTimeout(() => callback(null, { host: 'api.example.com', port: 443 }), 50);
}

function validateConfig(config, callback) {
  setTimeout(() => {
    if (!config.host) return callback(new Error('Missing host'));
    callback(null, config);
  }, 50);
}

function fetchData(config, callback) {
  setTimeout(() => callback(null, { records: 42, source: config.host }), 50);
}

function saveResult(data, callback) {
  setTimeout(() => callback(null, `Saved ${data.records} records`), 50);
}

// CALLBACK HELL — also called "pyramid of doom":
readConfig((err, config) => {
  if (err) return console.error('readConfig failed:', err.message);
  validateConfig(config, (err, validConfig) => {
    if (err) return console.error('validateConfig failed:', err.message);
    fetchData(validConfig, (err, data) => {
      if (err) return console.error('fetchData failed:', err.message);
      saveResult(data, (err, result) => {
        if (err) return console.error('saveResult failed:', err.message);
        console.log('Pipeline complete:', result);
        // Imagine 3 more nested levels... this is callback hell.
        // Problems:
        // 1. Hard to read (grows rightward)
        // 2. Error handling repeated at every level
        // 3. Hard to run steps in parallel
        // 4. Impossible to share results between non-adjacent steps
      });
    });
  });
});

// =============================================================================
// DEMO 3: Mitigating callback hell with named functions
// =============================================================================

console.log('\n=== 3. Named Functions (partial mitigation) ===');

// Flatten the nesting by using named functions instead of anonymous ones:
function onSaveResult(err, result) {
  if (err) return console.error('save failed:', err.message);
  console.log('Done:', result);
}

function onFetchData(err, data) {
  if (err) return console.error('fetch failed:', err.message);
  saveResult(data, onSaveResult);
}

function onValidate(err, config) {
  if (err) return console.error('validate failed:', err.message);
  fetchData(config, onFetchData);
}

function onReadConfig(err, config) {
  if (err) return console.error('read failed:', err.message);
  validateConfig(config, onValidate);
}

readConfig(onReadConfig);
// Better readability — but still fragile and hard to manage errors centrally.
// This is why Promises and async/await were invented.

// =============================================================================
// DEMO 4: Real-world callback — readFile
// =============================================================================

console.log('\n=== 4. Real readFile callback ===');

const thisFile = fileURLToPath(import.meta.url);
readFile(thisFile, 'utf8', (err, content) => {
  if (err) {
    console.error('Could not read file:', err.message);
    return;
  }
  const lines = content.split('\n').length;
  console.log(`This file has ${lines} lines.`);
});

// =============================================================================
// PITFALLS
// =============================================================================
//
// PITFALL 1: Forgetting to handle the error case
//   readFile(path, (err, data) => { console.log(data) }); // crashes if err !== null
//   Always check: if (err) return handleError(err);
//
// PITFALL 2: Calling the callback more than once
//   function bad(cb) { if (x) cb(null, 1); cb(null, 2); } // cb called twice!
//   Add 'return' before every callback call, or use a 'called' flag.
//
// PITFALL 3: Synchronous vs asynchronous callbacks
//   Array.forEach is SYNCHRONOUS — callback runs immediately.
//   fs.readFile callback is ASYNCHRONOUS — runs later.
//   Mixing them in the same mental model causes bugs.
//
// NEXT: Promises solve all of these issues → see 02-promises.js
