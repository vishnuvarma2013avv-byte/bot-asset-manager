const crypto = require('crypto');
const config = require('../config');

function tokenFor(password) {
  return crypto.createHash('sha256').update('nova-console:' + password).digest('hex');
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > -1) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1));
  }
  return out;
}

function isAuthed(req) {
  const token = parseCookies(req).nova_token || req.query.token || req.headers['x-console-token'];
  return token && token === tokenFor(config.dashboardPassword);
}

function requireAuth(req, res, next) {
  if (isAuthed(req)) return next();
  if (req.path.startsWith('/api') || req.path.startsWith('/ws')) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  return res.redirect('/login?next=' + encodeURIComponent(req.originalUrl));
}

module.exports = { tokenFor, isAuthed, requireAuth, parseCookies };
