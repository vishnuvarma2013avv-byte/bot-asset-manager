const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ok, err } = require('../../../utils/embed');

module.exports = {
  category: 'Moderation',
  permissions: [PermissionFlagsBits.KickMembers],
  botPermissions: [PermissionFlagsBits.KickMembers],
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server')
    .addUserOption((o) => o.setName('user').setDescription('Who to kick').setRequired(true))
    .addStringOption((o) => o.setName('reason').setDescription('Reason')),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const member = interaction.guild.members.cache.get(target.id);
    if (!member) return err(interaction, 'That user is not in this server.');
    if (member.roles.highest.position >= interaction.member.roles.highest.position)
      return err(interaction, "You can't kick someone with an equal or higher role.");
    if (!member.kickable) return err(interaction, "I can't kick that user (role hierarchy).");
    try {
      await member.kick(reason);
    } catch (e) {
      return err(interaction, e.message);
    }
    return ok(interaction, 'User kicked', `**${target.tag}** was kicked.\nReason: ${reason}`);
  },
};
