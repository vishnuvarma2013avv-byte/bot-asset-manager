const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ok, err } = require('../../../utils/embed');

module.exports = {
  category: 'Moderation',
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('unlock')
    .setDescription('Unlock this channel'),
  async execute({ client, interaction }) {
    try {
      await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: null }, { reason: `unlock by ${interaction.user.tag}` });
    } catch (e) {
      return err(interaction, e.message);
    }
    return ok(interaction, 'Channel unlocked', '🔓 @everyone can send messages again.');
  },
};
