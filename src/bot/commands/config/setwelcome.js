const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Config',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('setwelcome')
    .setDescription('Set the welcome message (placeholders: {user} {username} {guild} {count})')
    .addChannelOption((o) => o.setName('channel').setDescription('Welcome channel (empty to disable)'))
    .addStringOption((o) => o.setName('message').setDescription('Message text').setMaxLength(1000)),
  async execute({ client, interaction }) {
    const settings = client.db.getGuild(interaction.guildId);
    const channel = interaction.options.getChannel('channel');
    const message = interaction.options.getString('message');
    if (!channel && !message) return err(interaction, 'Provide a channel and/or message.');
    if (channel) {
      settings.welcome.channel = channel.id;
      settings.welcome.enabled = true;
    }
    if (message) settings.welcome.message = message;
    await client.db.save();
    return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Welcome ${channel ? `set to <#${channel.id}>` : 'kept'}${message ? `\nPreview: ${message.replace('{user}', interaction.user).replace('{username}', interaction.user.username).replace('{guild}', interaction.guild.name).replace('{count}', interaction.guild.memberCount)}` : ''}`)] });
  },
};
