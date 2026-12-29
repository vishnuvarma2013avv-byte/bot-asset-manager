const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

const EVENTS_DIR = path.join(__dirname, 'events');

function loadEvents(client) {
  if (!fs.existsSync(EVENTS_DIR)) return 0;
  let count = 0;
  for (const file of fs.readdirSync(EVENTS_DIR)) {
    if (!file.endsWith('.js')) continue;
    const evt = require(path.join(EVENTS_DIR, file));
    if (!evt.name || typeof evt.execute !== 'function') continue;
    const handler = (...args) => {
      try {
        evt.execute(client, ...args);
      } catch (e) {
        logger.error(`Event ${evt.name} error:`, e);
      }
    };
    if (evt.once) client.once(evt.name, handler);
    else client.on(evt.name, handler);
    count++;
  }
  logger.info(`Loaded ${count} events.`);
  return count;
}

module.exports = { loadEvents };
