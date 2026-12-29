const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ok, err, fmtDuration, parseDuration } = require('../../../utils/embed');

module.exports = {
  category: 'Moderation',
  permissions: [PermissionFlagsBits.ModerateMembers],
  botPermissions: [PermissionFlagsBits.ModerateMembers],
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Timeout a member (e.g. 10m, 1h, 1d)')
    .addUserOption((o) => o.setName('user').setDescription('Who to timeout').setRequired(true))
    .addStringOption((o) => o.setName('duration').setDescription('Duration (1m–1w)').setRequired(true))
    .addStringOption((o) => o.setName('reason').setDescription('Reason')),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user');
    const ms = parseDuration(interaction.options.getString('duration'));
    if (!ms || ms > 7 * 86400000) return err(interaction, 'Invalid duration (use e.g. 10m, 1h, max 7d).');
    const member = interaction.guild.members.cache.get(target.id);
    if (!member) return err(interaction, 'That user is not in this server.');
    if (member.roles.highest.position >= interaction.member.roles.highest.position)
      return err(interaction, "You can't timeout someone with an equal or higher role.");
    if (!member.moderatable) return err(interaction, "I can't timeout that user (role hierarchy).");
    try {
      await member.timeout(ms, interaction.options.getString('reason') || 'No reason');
    } catch (e) {
      return err(interaction, e.message);
    }
    return ok(interaction, 'User timed out', `**${target.tag}** timed out for **${fmtDuration(ms)}**.`);
  },
};
