/**
 * Phase 4 — Project 1: CLI Report Tool
 * A CLI that reads a config file, calls a REST API, and outputs a formatted report.
 *
 * Run: node src/07-projects/01-cli-report/report.js --help
 *      node src/07-projects/01-cli-report/report.js github --org nodejs --format table
 *      node src/07-projects/01-cli-report/report.js github --org nodejs --format json
 */

import { Command } from 'commander';
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const program = new Command();

program.name('report').description('Generate reports from REST APIs').version('1.0.0');

// =============================================================================
// HELPERS
// =============================================================================

async function fetchJson(url, headers = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'srectl/1.0', ...headers },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
    return response.json();
  } finally {
    clearTimeout(timer);
  }
}

function formatTable(rows, columns) {
  const widths = columns.map((col) =>
    Math.max(col.header.length, ...rows.map((r) => String(r[col.key] ?? '').length))
  );
  const header = columns.map((c, i) => c.header.padEnd(widths[i])).join('  ');
  const divider = widths.map((w) => '-'.repeat(w)).join('  ');
  const body = rows.map((r) =>
    columns.map((c, i) => String(r[c.key] ?? '').padEnd(widths[i])).join('  ')
  );
  return [header, divider, ...body].join('\n');
}

async function loadConfig(path) {
  if (!existsSync(path)) return {};
  return JSON.parse(await readFile(path, 'utf8'));
}

// =============================================================================
// GITHUB REPORT
// =============================================================================

program
  .command('github')
  .description('Report on GitHub repositories for an organization')
  .option('--org <org>', 'GitHub organization name', 'nodejs')
  .option('--limit <n>', 'Number of repos to show', '10')
  .option('-f, --format <format>', 'Output format: table, json, csv', 'table')
  .option('-o, --output <file>', 'Write output to file')
  .option('--token <token>', 'GitHub token (or set GITHUB_TOKEN env var)')
  .action(async (options) => {
    const token = options.token ?? process.env.GITHUB_TOKEN;
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    console.error(`Fetching repos for ${options.org}...`);

    let repos;
    try {
      repos = await fetchJson(
        `https://api.github.com/orgs/${options.org}/repos?sort=updated&per_page=${options.limit}`,
        headers
      );
    } catch (err) {
      console.error('API error:', err.message);
      process.exitCode = 1;
      return;
    }

    const rows = repos.map((r) => ({
      name: r.name,
      stars: r.stargazers_count,
      forks: r.forks_count,
      language: r.language ?? 'N/A',
      updated: r.updated_at.slice(0, 10),
      archived: r.archived ? 'yes' : 'no',
    }));

    let output;
    if (options.format === 'json') {
      output = JSON.stringify(rows, null, 2);
    } else if (options.format === 'csv') {
      const header = 'name,stars,forks,language,updated,archived';
      const lines = rows.map(
        (r) => `${r.name},${r.stars},${r.forks},${r.language},${r.updated},${r.archived}`
      );
      output = [header, ...lines].join('\n');
    } else {
      output = formatTable(rows, [
        { key: 'name', header: 'REPOSITORY' },
        { key: 'stars', header: 'STARS' },
        { key: 'forks', header: 'FORKS' },
        { key: 'language', header: 'LANGUAGE' },
        { key: 'updated', header: 'UPDATED' },
        { key: 'archived', header: 'ARCHIVED' },
      ]);
    }

    if (options.output) {
      await writeFile(resolve(options.output), output);
      console.error(`Report written to ${options.output}`);
    } else {
      console.log(output);
    }
  });

// =============================================================================
// SYSTEM REPORT
// =============================================================================

program
  .command('system')
  .description('Generate a local system information report')
  .option('-f, --format <format>', 'Output format: table, json', 'table')
  .action(async (options) => {
    const { default: os } = await import('node:os');

    const info = {
      hostname: os.hostname(),
      platform: os.platform(),
      arch: os.arch(),
      nodeVersion: process.version,
      cpuCores: os.cpus().length,
      totalMemGb: (os.totalmem() / 1024 / 1024 / 1024).toFixed(2),
      freeMemGb: (os.freemem() / 1024 / 1024 / 1024).toFixed(2),
      uptime: Math.floor(os.uptime() / 3600) + 'h',
    };

    if (options.format === 'json') {
      console.log(JSON.stringify(info, null, 2));
    } else {
      console.log('\n=== System Report ===\n');
      Object.entries(info).forEach(([key, value]) => {
        const label = key.replace(/([A-Z])/g, ' $1').toLowerCase();
        console.log(`  ${label.padEnd(18)} ${value}`);
      });
    }
  });

program.parse();
