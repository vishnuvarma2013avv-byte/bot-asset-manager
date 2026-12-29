const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ok, err } = require('../../../utils/embed');

module.exports = {
  category: 'Moderation',
  permissions: [PermissionFlagsBits.ManageChannels],
  botPermissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('lock')
    .setDescription('Lock this channel (no sending for @everyone)')
    .addStringOption((o) => o.setName('reason').setDescription('Reason')),
  async execute({ client, interaction }) {
    try {
      await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false }, { reason: interaction.options.getString('reason') || `lock by ${interaction.user.tag}` });
    } catch (e) {
      return err(interaction, e.message);
    }
    return ok(interaction, 'Channel locked', '🔒 @everyone can no longer send messages here.');
  },
};
