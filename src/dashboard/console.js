const logger = require('../utils/logger');
const { tokenFor } = require('./auth');
const config = require('../config');
const { loadCommands } = require('../bot/commandHandler');

const VERSION = require('../../package.json').version;

function send(ws, obj) {
  if (ws.readyState === 1) ws.send(JSON.stringify(obj));
}

function line(ws, text) {
  send(ws, { type: 'line', text: String(text) });
}

async function runCommand(client, input, ws) {
  const parts = input.trim().split(/\s+/);
  const cmd = (parts.shift() || '').toLowerCase();
  const args = parts;

  const need = (n, usage) => {
    if (args.length < n) {
      line(ws, `Usage: ${usage}`);
      return false;
    }
    return true;
  };

  switch (cmd) {
    case '':
      return;
    case 'help':
      line(ws, [
        'Console commands:',
        '  help                         this list',
        '  status                       bot status overview',
        '  stats                        database stats',
        '  guilds [n]                   list servers (default 20)',
        '  say <channelId> <text>       send a message',
        '  broadcast <text>             message to every server',
        '  announce <text>              embed to log channels',
        '  leave <guildId>              leave a server',
        '  setpresence <text>           change the playing status',
        '  reload                       reload slash commands',
        '  blacklist <add|remove|list> [userId]',
        '  logs [n]                     last n log lines (default 15)',
        '  uptime                       bot uptime',
        '  eval <code>                  run JS (owner)',
        '  restart                      restart the process',
        '  shutdown                     stop the bot',
      ].join('\n'));
      return;

    case 'status': {
      if (!client.isReady()) return line(ws, 'Bot is OFFLINE (dashboard-only mode).');
      const users = client.guilds.cache.reduce((a, g) => a + g.memberCount, 0);
      line(ws, [
        `Bot:        ${client.user.tag} (${client.user.id})`,
        `Version:    ${VERSION}  •  Node ${process.version}`,
        `Uptime:     ${fmt(client.uptime)}`,
        `Servers:    ${client.guilds.cache.size}`,
        `Users:      ${users}`,
        `Commands:   ${client.commands.size}`,
        `Ping:       ${client.ws.ping}ms`,
        `Memory:     ${Math.round(process.memoryUsage().rss / 1048576)} MB`,
        `AI:         ${config.ai.apiKey ? 'API' : 'offline brain'} • model ${config.ai.model}`,
      ].join('\n'));
      return;
    }

    case 'stats': {
      const s = client.db.stats();
      line(ws, `Guilds in DB: ${s.guilds}  •  Users: ${s.users}  •  Active giveaways: ${s.giveaways}  •  Reminders: ${s.reminders}`);
      return;
    }

    case 'guilds': {
      if (!client.isReady()) return line(ws, 'Bot is OFFLINE.');
      const n = parseInt(args[0], 10) || 20;
      const list = client.guilds.cache.sort((a, b) => b.memberCount - a.memberCount).slice(0, n);
      for (const g of list) line(ws, `${g.id}  ${String(g.memberCount).padStart(6)} members  ${g.name.slice(0, 50)}`);
      line(ws, `— ${list.length} shown of ${client.guilds.cache.size}`);
      return;
    }

    case 'say': {
      if (!need(2, 'say <channelId> <text>')) return;
      const ch = await client.channels.fetch(args[0]).catch(() => null);
      if (!ch) return line(ws, `Channel ${args[0]} not found.`);
      await ch.send(args.slice(1).join(' '));
      line(ws, `✅ sent to <#${ch.id}>`);
      return;
    }

    case 'broadcast': {
      if (!need(1, 'broadcast <text>')) return;
      if (!client.isReady()) return line(ws, 'Bot is OFFLINE.');
      const text = args.join(' ');
      const { EmbedBuilder } = require('discord.js');
      const embed = new EmbedBuilder().setColor(config.colors.primary).setTitle('📢 Broadcast').setDescription(text).setTimestamp();
      let sent = 0;
      for (const g of client.guilds.cache.values()) {
        const ch = g.systemChannel || g.channels.cache.find((c) => c.isTextBased() && c.permissionsFor(g.members.me)?.has('SendMessages'));
        if (ch) {
          try { await ch.send({ embeds: [embed] }); sent++; } catch { /* nope */ }
        }
      }
      line(ws, `✅ broadcast sent to ${sent}/${client.guilds.cache.size} servers`);
      return;
    }

    case 'announce': {
      if (!need(1, 'announce <text>')) return;
      if (!client.isReady()) return line(ws, 'Bot is OFFLINE.');
      const text = args.join(' ');
      const { EmbedBuilder } = require('discord.js');
      const embed = new EmbedBuilder().setColor(config.colors.primary).setTitle('📢 Announcement').setDescription(text).setTimestamp();
      let sent = 0;
      for (const g of client.guilds.cache.values()) {
        const settings = client.db.getGuild(g.id);
        const target = settings.logChannel || g.systemChannelId;
        const ch = target ? g.channels.cache.get(target) : null;
        if (ch) {
          try { await ch.send({ embeds: [embed] }); sent++; } catch { /* nope */ }
        }
      }
      line(ws, `✅ announcement sent to ${sent}/${client.guilds.cache.size} servers`);
      return;
    }

    case 'leave': {
      if (!need(1, 'leave <guildId>')) return;
      const g = client.guilds.cache.get(args[0]);
      if (!g) return line(ws, 'Guild not found.');
      await g.leave();
      line(ws, `✅ left ${g.name}`);
      return;
    }

    case 'setpresence': {
      if (!need(1, 'setpresence <text>')) return;
      if (!client.isReady()) return line(ws, 'Bot is OFFLINE.');
      client.user.setActivity(args.join(' '), { type: 2 });
      line(ws, '✅ presence updated');
      return;
    }

    case 'reload': {
      const count = loadCommands();
      line(ws, `✅ reloaded ${count} commands`);
      return;
    }

    case 'blacklist': {
      const action = args[0]?.toLowerCase();
      if (action === 'list') {
        const ids = Object.entries(client.db.data.users).filter(([, u]) => u.blacklisted).map(([id]) => id);
        return line(ws, ids.length ? `Blacklisted: ${ids.join(', ')}` : 'Blacklist is empty.');
      }
      if (!need(2, 'blacklist <add|remove> <userId>')) return;
      const id = args[1];
      if (!/^\d{15,20}$/.test(id)) return line(ws, 'Invalid user ID.');
      const u = client.db.getUser(id);
      u.blacklisted = action === 'add';
      await client.db.save();
      return line(ws, `✅ ${id} ${u.blacklisted ? 'blacklisted' : 'unblacklisted'}`);
    }

    case 'logs': {
      const n = parseInt(args[0], 10) || 15;
      const entries = logger.getRing().slice(-n);
      for (const e of entries) line(ws, `[${e.time.slice(11, 19)}] [${e.level}] ${e.message}`);
      return;
    }

    case 'uptime': {
      if (!client.isReady()) return line(ws, 'Bot is OFFLINE.');
      return line(ws, `Uptime: ${fmt(client.uptime)} (ready since ${new Date(Date.now() - client.uptime).toISOString()})`);
    }

    case 'eval': {
      if (!need(1, 'eval <code>')) return;
      try {
        const code = args.join(' ');
        let fn;
        try { fn = new Function('client', 'require', 'fetch', `return (async () => { return (${code}); })();`); new Function(`return (${code});`); } catch { fn = new Function('client', 'require', 'fetch', `return (async () => { ${code} })();`); }
        const result = await fn(client, require, fetch);
        const text = result === undefined ? 'undefined' : typeof result === 'string' ? result : JSON.stringify(result, null, 2) ?? String(result);
        line(ws, String(text).slice(0, 3800));
      } catch (e) {
        line(ws, 'Error: ' + String(e.stack || e).slice(0, 2000));
      }
      return;
    }

    case 'restart':
      line(ws, '🔄 restarting…');
      send(ws, { type: 'restart' });
      setTimeout(() => process.exit(0), 500);
      return;

    case 'shutdown':
      line(ws, '🛑 shutting down…');
      send(ws, { type: 'shutdown' });
      setTimeout(() => {
        try { client.destroy(); } catch { /* already down */ }
        process.exit(0);
      }, 500);
      return;

    default:
      line(ws, `Unknown command: ${cmd}. Type "help".`);
  }
}

function fmt(ms) {
  if (!ms) return '0s';
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [d && `${d}d`, h && `${h}h`, m && `${m}m`, `${sec}s`].filter(Boolean).join(' ');
}

function createConsole(client, ws, req) {
  const url = new URL(req.url, 'http://localhost');
  if (url.searchParams.get('token') !== tokenFor(config.dashboardPassword)) {
    send(ws, { type: 'line', text: '❌ unauthorized — bad console token' });
    ws.close();
    return;
  }
  send(ws, { type: 'banner', text: `Nova console • ${VERSION} • type "help"` });

  const onLog = (entry) => send(ws, { type: 'log', entry });
  logger.onLog(onLog);

  ws.on('message', (raw) => {
    const input = raw.toString().trim();
    if (!input) return;
    line(ws, `> ${input}`);
    runCommand(client, input, ws).catch((e) => line(ws, 'Error: ' + (e.stack || e.message)));
  });

  ws.on('close', () => logger.offLog(onLog));
  ws.on('error', () => logger.offLog(onLog));
}

module.exports = { createConsole };
