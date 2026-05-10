/**
 * Phase 0 — Exercise 1: System Info Script
 *
 * YOUR TASK: Complete the three functions below.
 * When done, run: node exercises/01-foundations/exercise-01.js
 *
 * Goal: Write a script that prints a system report using only Node.js built-ins.
 * No npm packages allowed — only node:os, node:path, node:process.
 */

import os from 'node:os';
import path from 'node:path';

// =============================================================================
// EXERCISE 1: System Memory Report
// Print free memory and total memory in GB, rounded to 2 decimal places.
// Expected output example:
//   Free memory : 4.23 GB
//   Total memory: 16.00 GB
// =============================================================================
function printMemoryReport() {
  // TODO: Use os.freemem() and os.totalmem()
  // Hint: bytes → GB = bytes / 1024 / 1024 / 1024
  // Hint: toFixed(2) rounds to 2 decimal places
  console.log('=== Memory Report ===');
  // your code here
}

// =============================================================================
// EXERCISE 2: Environment Report
// Print these values:
//   - Node.js version
//   - Platform (operating system)
//   - Number of CPU cores
//   - Home directory
//   - Current working directory
// =============================================================================
function printEnvironmentReport() {
  console.log('\n=== Environment Report ===');
  // TODO: Use process.version, process.platform, os.cpus(), os.homedir(), process.cwd()
  // your code here
}

// =============================================================================
// EXERCISE 3: Path Manipulation
// Given the path: '/home/user/projects/myapp/src/utils/helper.ts'
// Print:
//   - The directory name (dirname)
//   - The base filename (basename)
//   - The file extension
//   - The filename without extension
//   - An absolute path joining your home dir + 'projects' + 'myapp'
// =============================================================================
function printPathReport() {
  const samplePath = '/home/user/projects/myapp/src/utils/helper.ts';
  console.log('\n=== Path Report ===');
  // TODO: Use path.dirname(), path.basename(), path.extname(), path.join(), os.homedir()
  // your code here
}

// Run all exercises
printMemoryReport();
printEnvironmentReport();
printPathReport();

// =============================================================================
// BONUS CHALLENGE: Event Loop Prediction
// Before running the code below, write down the order you expect.
// Then uncomment it and run to check.
// =============================================================================

// console.log('A');
// setTimeout(() => console.log('B'), 0);
// Promise.resolve().then(() => console.log('C'));
// Promise.resolve().then(() => {
//   console.log('D');
//   setTimeout(() => console.log('E'), 0);
// });
// process.nextTick(() => console.log('F'));
// console.log('G');
//
// Expected order: A, G, F, C, D, B, E
// Why? A+G=sync. F=nextTick(highest async priority). C+D=promise microtasks.
//      D schedules E as new macrotask. B fires. E fires last.
