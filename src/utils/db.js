const fs = require('fs');
const path = require('path');

const DB_FILE = process.env.DB_PATH || path.join(process.cwd(), 'data', 'db.json');

function defaultGuild(id) {
  return {
    id,
    prefix: '!',
    automod: {
      enabled: true,
      antiSpam: true,
      antiLink: false,
      antiInvite: true,
      antiCaps: false,
      antiMentions: false,
      badWords: ['nazi', 'hitler'],
      whitelist: [], // {type:'channel'|'role', id}
      punish: { delete: true, warn: true, timeout: 0 },
    },
    welcome: { enabled: false, channel: null, message: '' },
    goodbye: { enabled: false, channel: null, message: '' },
    autorole: null,
    logChannel: null, // moderation + automod log
    modRole: null,
    ai: { channel: null, persona: 'You are Nova, a friendly and witty Discord assistant. Keep answers concise and use markdown.', mode: 'reply' },
    ticket: { category: null, panelChannel: null, logChannel: null, supportRole: null },
  };
}

function defaultUser(id) {
  return {
    id,
    coins: 1000,
    xp: 0,
    gxp: {}, // per-guild xp: guildId -> xp
    level: 0,
    messages: 0,
    warnings: {}, // guildId -> [ {by, reason, at} ]
    afk: null, // {reason, since}
    inventory: {}, // itemId -> count
    lastDaily: 0,
    lastWork: 0,
    lastBeg: 0,
    lastGamble: 0,
    lastPay: 0,
    lastRob: 0,
    aiHistory: {}, // key `${guildId}:${channelId}` -> [ {role, content} ]
    blacklisted: false,
  };
}

class DB {
  constructor() {
    this.data = { guilds: {}, users: {}, giveaways: [], tickets: [], reminders: [], meta: { startedAt: Date.now() } };
    this._queue = Promise.resolve();
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
        this.data = Object.assign(this.data, parsed);
      }
    } catch (e) {
      console.error('Failed to load database, starting fresh:', e.message);
    }
  }

  save() {
    // serialize writes through a promise queue
    this._queue = this._queue.then(() => {
      try {
        fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
        const tmp = DB_FILE + '.tmp';
        fs.writeFileSync(tmp, JSON.stringify(this.data, null, 1));
        fs.renameSync(tmp, DB_FILE);
      } catch (e) {
        console.error('DB save failed:', e.message);
      }
    });
    return this._queue;
  }

  getGuild(id) {
    if (!this.data.guilds[id]) this.data.guilds[id] = defaultGuild(id);
    // deep-merge missing keys from defaults (forward compatible)
    const d = defaultGuild(id);
    merge(this.data.guilds[id], d);
    return this.data.guilds[id];
  }

  getUser(id) {
    if (!this.data.users[id]) this.data.users[id] = defaultUser(id);
    merge(this.data.users[id], defaultUser(id));
    return this.data.users[id];
  }

  getGiveaways(guildId) {
    return this.data.giveaways.filter((g) => !g.ended && (guildId ? g.guildId === guildId : true));
  }

  addReminder(r) {
    this.data.reminders.push(r);
    return this.save();
  }

  removeReminder(id) {
    this.data.reminders = this.data.reminders.filter((r) => r.id !== id);
    return this.save();
  }

  stats() {
    return {
      guilds: Object.keys(this.data.guilds).length,
      users: Object.keys(this.data.users).length,
      giveaways: this.data.giveaways.filter((g) => !g.ended).length,
      reminders: this.data.reminders.length,
    };
  }
}

// recursive merge of missing defaults
function merge(target, defaults) {
  for (const key of Object.keys(defaults)) {
    const dv = defaults[key];
    if (dv !== null && typeof dv === 'object' && !Array.isArray(dv)) {
      if (typeof target[key] !== 'object' || target[key] === null) target[key] = {};
      merge(target[key], dv);
    } else if (target[key] === undefined) {
      target[key] = dv;
    }
  }
}

module.exports = new DB();
