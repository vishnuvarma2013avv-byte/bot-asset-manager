const { ActivityType } = require('discord.js');
const { loadCommands, deployCommands } = require('../commandHandler');
const logger = require('../../utils/logger');

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    logger.ready(`Logged in as ${client.user.tag}`);
    client.user.setPresence({
      activities: [{ name: `/help • ${client.guilds.cache.size} servers`, type: ActivityType.Watching }],
      status: 'online',
    });

    // restore runtime AI model
    if (client.db.data.meta?.aiModel) client.config.ai.model = client.db.data.meta.aiModel;

    loadCommands();
    await deployCommands();
    scheduleReminders(client);
    require('../giveaway').init();
  },
};

function scheduleReminders(client) {
  const now = Date.now();
  for (const r of client.db.data.reminders) {
    const delay = r.due - now;
    if (delay < 0) continue;
    setTimeout(async () => {
      try {
        const ch = await client.channels.fetch(r.channelId);
        if (ch) await ch.send(`⏰ **Reminder for <@${r.userId}>:** ${r.text}`);
        else {
          const u = await client.users.fetch(r.userId);
          await u.send(`⏰ **Reminder:** ${r.text}`);
        }
      } catch {
        try {
          const u = await client.users.fetch(r.userId);
          await u.send(`⏰ **Reminder:** ${r.text}`);
        } catch { /* user gone */ }
      }
      client.db.removeReminder(r.id);
    }, Math.min(delay, 2147483647));
  }
  if (client.db.data.reminders.length) logger.info(`Scheduled ${client.db.data.reminders.length} pending reminders.`);
}
