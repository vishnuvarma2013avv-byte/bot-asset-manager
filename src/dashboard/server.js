const path = require('path');
const http = require('http');
const express = require('express');
const { WebSocketServer } = require('ws');
const config = require('../config');
const logger = require('../utils/logger');
const { tokenFor, isAuthed, requireAuth } = require('./auth');
const { createConsole } = require('./console');

const VERSION = require('../../package.json').version;

function commandList(client) {
  if (!client || !client.commands) return [];
  return [...client.commands.values()]
    .map((c) => {
      const json = c.data.toJSON();
      const subs = (json.options || []).filter((o) => o.type === 1).map((o) => o.name);
      const groups = (json.options || []).filter((o) => o.type === 2).flatMap((g) => (g.options || []).map((s) => `${g.name} ${s.name}`));
      return {
        name: json.name,
        description: json.description,
        category: c.category || 'Misc',
        ownerOnly: !!c.ownerOnly,
        subcommands: [...subs, ...groups],
        options: (json.options || []).filter((o) => o.type !== 1 && o.type !== 2).map((o) => o.name),
      };
    })
    .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
}

function statsFor(client) {
  const ready = !!(client && client.isReady && client.isReady());
  const base = {
    online: ready,
    version: VERSION,
    node: process.version,
    dashboardOnly: !client,
    uptimeSec: Math.floor(process.uptime()),
    memoryMb: Math.round(process.memoryUsage().rss / 1048576),
    commands: client?.commands?.size || commandList(client).length,
    aiMode: config.ai.apiKey ? 'api' : 'offline',
    aiModel: config.ai.model,
  };
  if (!ready) return { ...base, guilds: 0, members: 0, ping: null, bot: null, db: client?.db?.stats?.() || null };
  return {
    ...base,
    bot: { tag: client.user.tag, id: client.user.id, avatar: client.user.displayAvatarURL({ size: 256 }) },
    guilds: client.guilds.cache.size,
    members: client.guilds.cache.reduce((a, g) => a + (g.memberCount || 0), 0),
    ping: client.ws.ping,
    uptimeSec: Math.floor(client.uptime / 1000),
    db: client.db.stats(),
    ring: logger.getRing().length,
  };
}

function startDashboard(client) {
  const app = express();
  const port = config.port;
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));
  app.use(express.urlencoded({ extended: false }));
  app.use(express.static(path.join(__dirname, 'public')));

  // ---- public pages ----
  app.get('/', (req, res) => {
    res.render('index', { page: 'home', title: 'Nova — Dashboard', stats: statsFor(client), dashUrl: config.dashboardUrl });
  });
  app.get('/commands', (req, res) => {
    res.render('commands', { page: 'commands', title: 'Commands — Nova', commands: commandList(client) });
  });
  app.get('/api/stats', (req, res) => res.json(statsFor(client)));
  app.get('/api/commands', (req, res) => res.json(commandList(client)));
  app.get('/health', (req, res) => res.json({ ok: true, online: !!client?.isReady?.() }));

  // ---- auth ----
  app.get('/login', (req, res) => {
    if (isAuthed(req)) return res.redirect('/console');
    res.render('login', { page: 'login', title: 'Login — Nova', error: null, next: req.query.next || '/console' });
  });
  app.post('/login', (req, res) => {
    const pw = String(req.body.password || '');
    const next = typeof req.body.next === 'string' && req.body.next.startsWith('/') ? req.body.next : '/console';
    if (pw !== config.dashboardPassword) {
      logger.warn('Dashboard login failed from ' + req.ip);
      return res.status(401).render('login', { page: 'login', title: 'Login — Nova', error: 'Wrong password.', next });
    }
    logger.info('Dashboard login from ' + req.ip);
    res.cookie('nova_token', tokenFor(config.dashboardPassword), { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 3600 * 1000 });
    return res.redirect(next);
  });
  app.get('/logout', (req, res) => {
    res.clearCookie('nova_token');
    res.redirect('/');
  });

  // ---- protected ----
  app.get('/console', requireAuth, (req, res) => {
    res.render('console', { page: 'console', title: 'Console — Nova', token: tokenFor(config.dashboardPassword), version: VERSION });
  });
  app.get('/api/console/logs', requireAuth, (req, res) => res.json(logger.getRing().slice(-200)));

  app.use((req, res) => res.status(404).render('404', { page: '', title: 'Not found — Nova' }));

  const server = http.createServer(app);

  // WebSocket console at /ws/console?token=...
  const wss = new WebSocketServer({ noServer: true });
  server.on('upgrade', (req, socket, head) => {
    if (!req.url.startsWith('/ws/console')) return socket.destroy();
    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req);
    });
  });
  wss.on('connection', (ws, req) => createConsole(client, ws, req));

  server.listen(port, '0.0.0.0', () => {
    logger.ready(`Dashboard live on http://0.0.0.0:${port}${config.dashboardUrl ? ` (public: ${config.dashboardUrl})` : ''}`);
  });
  server.on('error', (e) => logger.error('Dashboard error: ' + e.message));
  return server;
}

module.exports = { startDashboard, commandList, statsFor };
