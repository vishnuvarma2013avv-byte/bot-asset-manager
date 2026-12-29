const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ok, err, fmtDuration, parseDuration } = require('../../../utils/embed');

module.exports = {
  category: 'Moderation',
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('Set channel slowmode (0s to disable, max 6h)')
    .addStringOption((o) => o.setName('duration').setDescription('e.g. 10s, 5m, 1h, 0s').setRequired(true)),
  async execute({ client, interaction }) {
    const ms = parseDuration(interaction.options.getString('duration'));
    if (ms === null) return err(interaction, 'Invalid duration (use e.g. 10s, 5m, 1h, 0s).');
    const seconds = Math.min(Math.floor(ms / 1000), 21600);
    try {
      await interaction.channel.setRateLimitPerUser(seconds, `slowmode by ${interaction.user.tag}`);
    } catch (e) {
      return err(interaction, e.message);
    }
    return seconds === 0
      ? ok(interaction, 'Slowmode disabled')
      : ok(interaction, 'Slowmode set', `Slowmode is now **${fmtDuration(seconds * 1000)}**.`);
  },
};
