#!/usr/bin/env node
/**
 * Phase 3 — Lesson 4: Building a CLI Tool
 * Docs: https://github.com/tj/commander.js
 *
 * Run: node src/09-nodejs-devops/04-cli-tool/cli.js --help
 *      node src/09-nodejs-devops/04-cli-tool/cli.js health --servers web-01 web-02
 *      node src/09-nodejs-devops/04-cli-tool/cli.js status --format json
 *
 * This teaches: commander.js, argument parsing, subcommands, --help generation,
 * exit codes, and the bin field in package.json.
 */

import { Command } from 'commander';

// =============================================================================
// SETUP: create the CLI program
// =============================================================================

const program = new Command();

program
  .name('srectl')
  .description('SRE Operations CLI — manage deployments and run health checks')
  .version('1.0.0', '-v, --version');

// =============================================================================
// SUBCOMMAND: health
// =============================================================================

program
  .command('health')
  .description('Run health checks on servers')
  .argument('[servers...]', 'Server names to check (default: all)')
  .option('-t, --timeout <ms>', 'Request timeout in milliseconds', '5000')
  .option('-f, --format <format>', 'Output format: text or json', 'text')
  .option('--fail-fast', 'Stop on first failure')
  .action(async (servers, options) => {
    const targets = servers.length > 0 ? servers : ['web-01', 'web-02', 'web-03'];
    const timeout = parseInt(options.timeout);

    console.log(`Running health checks (timeout: ${timeout}ms)...`);

    const results = await Promise.allSettled(
      targets.map(async (server) => {
        // Simulate health check
        await new Promise((r) => setTimeout(r, Math.random() * 100));
        const healthy = !server.includes('fail');
        if (!healthy && options.failFast) {
          process.exitCode = 1;
          throw new Error(`${server} is down`);
        }
        return { server, healthy, latency: Math.floor(Math.random() * 200) };
      })
    );

    const data = results.map((r, i) => ({
      server: targets[i],
      status: r.status === 'fulfilled' && r.value.healthy ? 'healthy' : 'unhealthy',
      latency: r.status === 'fulfilled' ? r.value.latency : null,
      error: r.status === 'rejected' ? r.reason.message : null,
    }));

    if (options.format === 'json') {
      console.log(JSON.stringify(data, null, 2));
    } else {
      data.forEach(({ server, status, latency, error }) => {
        const icon = status === 'healthy' ? '✓' : '✗';
        const detail = error ?? `${latency}ms`;
        console.log(`  ${icon} ${server.padEnd(15)} ${status.padEnd(12)} ${detail}`);
      });
    }

    const failures = data.filter((d) => d.status !== 'healthy').length;
    if (failures > 0) {
      console.error(`\n${failures} server(s) unhealthy`);
      process.exitCode = 1;
    }
  });

// =============================================================================
// SUBCOMMAND: status
// =============================================================================

program
  .command('status')
  .description('Show deployment status')
  .option('-e, --env <environment>', 'Target environment', 'prod')
  .option('-f, --format <format>', 'Output format: text or json', 'text')
  .option('-n, --limit <count>', 'Number of deployments to show', '10')
  .action(async (options) => {
    // Simulated deployment data:
    const deployments = [
      { service: 'api', version: '2.1.0', status: 'running', replicas: '3/3', age: '2d' },
      { service: 'worker', version: '1.8.3', status: 'running', replicas: '2/2', age: '5h' },
      { service: 'cron', version: '2.1.0', status: 'degraded', replicas: '0/1', age: '10m' },
      { service: 'gateway', version: '3.0.1', status: 'running', replicas: '2/2', age: '1d' },
    ].slice(0, parseInt(options.limit));

    if (options.format === 'json') {
      console.log(JSON.stringify({ env: options.env, deployments }, null, 2));
      return;
    }

    console.log(`\nDeployments in ${options.env.toUpperCase()}:\n`);
    console.log(
      'SERVICE'.padEnd(12),
      'VERSION'.padEnd(10),
      'STATUS'.padEnd(12),
      'REPLICAS'.padEnd(10),
      'AGE'
    );
    console.log('-'.repeat(60));

    deployments.forEach(({ service, version, status, replicas, age }) => {
      const color = status === 'running' ? '\x1b[32m' : '\x1b[33m';
      const reset = '\x1b[0m';
      console.log(
        service.padEnd(12),
        version.padEnd(10),
        `${color}${status.padEnd(12)}${reset}`,
        replicas.padEnd(10),
        age
      );
    });
  });

// =============================================================================
// SUBCOMMAND: deploy
// =============================================================================

program
  .command('deploy <service> <version>')
  .description('Deploy a service to the target environment')
  .option('-e, --env <environment>', 'Target environment', 'staging')
  .option('--dry-run', 'Show what would happen without executing')
  .option('--no-health-check', 'Skip post-deploy health check')
  .action(async (service, version, options) => {
    console.log(`\nDeploying ${service}@${version} to ${options.env}...`);
    if (options.dryRun) {
      console.log('[DRY RUN] No changes made');
      return;
    }
    // In reality: kubectl set image, helm upgrade, etc.
    await new Promise((r) => setTimeout(r, 500));
    console.log(`✓ ${service}@${version} deployed to ${options.env}`);
    if (options.healthCheck) {
      console.log('Running health check...');
      await new Promise((r) => setTimeout(r, 200));
      console.log('✓ Health check passed');
    }
  });

// =============================================================================
// PARSE
// =============================================================================

program.parse(process.argv);

// If no command given, show help:
if (process.argv.length < 3) {
  program.outputHelp();
}
