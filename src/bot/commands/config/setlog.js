const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Config',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('setlog')
    .setDescription('Channel for moderation & automod logs (no channel = disabled)')
    .addChannelOption((o) => o.setName('channel').setDescription('Log channel')),
  async execute({ client, interaction }) {
    const settings = client.db.getGuild(interaction.guildId);
    const channel = interaction.options.getChannel('channel');
    settings.logChannel = channel ? channel.id : null;
    await client.db.save();
    const embed = channel
      ? new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Log channel set to <#${channel.id}>.`)
      : new EmbedBuilder().setColor(client.config.colors.warn).setDescription('✅ Log channel disabled.');
    return interaction.reply({ embeds: [embed] });
  },
};
