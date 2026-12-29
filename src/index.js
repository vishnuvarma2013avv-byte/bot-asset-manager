#!/usr/bin/env node
/**
 * Nova — entrypoint.
 *   npm start                 → Discord bot + web dashboard + console
 *   npm run dashboard         → dashboard only (no Discord login needed)
 */
require('dotenv').config();

const config = require('./config');
const logger = require('./utils/logger');
const client = require('./bot/client');
const { loadEvents } = require('./bot/eventHandler');
const { loadCommands } = require('./bot/commandHandler');
const { startDashboard } = require('./dashboard/server');

const dashboardOnly = process.argv.includes('--dashboard-only');

process.on('unhandledRejection', (reason) => logger.error('Unhandled rejection:', reason?.stack || reason));
process.on('uncaughtException', (err) => logger.error('Uncaught exception:', err?.stack || err));

async function shutdown(signal) {
  logger.warn(`Received ${signal}, shutting down…`);
  try {
    await client.db.save();
  } catch { /* best effort */ }
  try {
    client.destroy();
  } catch { /* not logged in */ }
  process.exit(0);
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

async function main() {
  loadEvents(client);
  loadCommands();
  startDashboard(client);

  if (dashboardOnly) {
    logger.warn('Running in dashboard-only mode — the Discord bot is NOT logged in.');
    return;
  }
  if (!config.token) {
    logger.error('DISCORD_TOKEN is missing. Copy .env.example to .env and set it. Dashboard is still running.');
    return;
  }
  try {
    await client.login(config.token);
  } catch (e) {
    logger.error(`Discord login failed: ${e.message}. Dashboard is still running.`);
  }
}

main();
