const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ok, err } = require('../../../utils/embed');

module.exports = {
  category: 'Moderation',
  permissions: [PermissionFlagsBits.BanMembers],
  botPermissions: [PermissionFlagsBits.BanMembers],
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Unban a user by ID')
    .addStringOption((o) => o.setName('userid').setDescription('User ID to unban').setRequired(true))
    .addStringOption((o) => o.setName('reason').setDescription('Reason')),
  async execute({ client, interaction }) {
    const id = interaction.options.getString('userid');
    if (!/^\d{15,20}$/.test(id)) return err(interaction, 'That does not look like a valid user ID.');
    try {
      await interaction.guild.bans.remove(id, interaction.options.getString('reason') || 'No reason');
    } catch (e) {
      return err(interaction, e.message.includes('Unknown Ban') ? 'That user is not banned.' : e.message);
    }
    return ok(interaction, 'User unbanned', `Unbanned <@${id}> (${id}).`);
  },
};
