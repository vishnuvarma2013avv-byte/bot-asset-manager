const { SlashCommandBuilder } = require('discord.js');
const { ok, err, parseDuration } = require('../../../utils/embed');

module.exports = {
  category: 'Utility',
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('remind')
    .setDescription('Set a reminder (e.g. 10m, 2h, 1d)')
    .addStringOption((o) => o.setName('duration').setDescription('When to remind you').setRequired(true))
    .addStringOption((o) => o.setName('text').setDescription('What to remind you about').setRequired(true)),
  async execute({ client, interaction }) {
    const ms = parseDuration(interaction.options.getString('duration'));
    if (!ms) return err(interaction, 'Invalid duration (e.g. 10m, 2h, 1d).');
    if (ms > 30 * 86400000) return err(interaction, 'Max reminder is 30 days.');
    const text = interaction.options.getString('text');
    const reminder = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      userId: interaction.user.id,
      channelId: interaction.channelId,
      text,
      due: Date.now() + ms,
    };
    await client.db.addReminder(reminder);
    setTimeout(async () => {
      try {
        const ch = await client.channels.fetch(reminder.channelId);
        await ch.send(`⏰ **Reminder for <@${reminder.userId}>:** ${text}`);
      } catch {
        try {
          const u = await client.users.fetch(reminder.userId);
          await u.send(`⏰ **Reminder:** ${text}`);
        } catch { /* gone */ }
      }
      client.db.removeReminder(reminder.id);
    }, Math.min(ms, 2147483647));
    return ok(interaction, 'Reminder set', `I'll remind you in **${Math.round(ms / 60000) || '<1'} minute(s)**.`);
  },
};
