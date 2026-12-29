const fs = require('fs');
const path = require('path');

const LEVELS = { debug: 'DEBUG', info: 'INFO', warn: 'WARN', error: 'ERROR', cmd: 'CMD', ready: 'READY' };
const COLORS = { debug: '\x1b[36m', info: '\x1b[34m', warn: '\x1b[33m', error: '\x1b[31m', cmd: '\x1b[35m', ready: '\x1b[32m' };
const RESET = '\x1b[0m';

const ring = []; // in-memory log buffer for the web console
const MAX_RING = 800;
const listeners = new Set();
let fileStream = null;

function ensureFile() {
  if (fileStream) return;
  try {
    const dir = path.join(process.cwd(), 'data');
    fs.mkdirSync(dir, { recursive: true });
    fileStream = fs.createWriteStream(path.join(dir, 'bot.log'), { flags: 'a' });
  } catch {
    fileStream = null;
  }
}

function log(level, ...args) {
  const time = new Date().toISOString();
  const tag = LEVELS[level] || level;
  const msg = args.map((a) => (typeof a === 'string' ? a : safeStringify(a))).join(' ');
  const line = `[${time}] [${tag}] ${msg}`;
  if (process.env.NODE_ENV !== 'test') {
    console.log(`${COLORS[level] || ''}${line}${RESET}`);
  }
  ensureFile();
  if (fileStream) fileStream.write(line + '\n');
  const entry = { time, level: tag, message: msg };
  ring.push(entry);
  if (ring.length > MAX_RING) ring.shift();
  for (const fn of listeners) {
    try {
      fn(entry);
    } catch {
      /* listener died */
    }
  }
}

function safeStringify(obj) {
  try {
    const seen = new Set();
    return JSON.stringify(obj, (k, v) => {
      if (typeof v === 'object' && v !== null) {
        if (seen.has(v)) return '[Circular]';
        seen.add(v);
      }
      return v;
    });
  } catch {
    return String(obj);
  }
}

module.exports = {
  debug: (...a) => log('debug', ...a),
  info: (...a) => log('info', ...a),
  warn: (...a) => log('warn', ...a),
  error: (...a) => log('error', ...a),
  cmd: (...a) => log('cmd', ...a),
  ready: (...a) => log('ready', ...a),
  onLog: (fn) => listeners.add(fn),
  offLog: (fn) => listeners.delete(fn),
  getRing: () => ring.slice(),
};
