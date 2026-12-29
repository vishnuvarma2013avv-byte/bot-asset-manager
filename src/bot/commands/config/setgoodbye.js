const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Config',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('setgoodbye')
    .setDescription('Set the goodbye message (placeholders: {user} {username} {guild} {count})')
    .addChannelOption((o) => o.setName('channel').setDescription('Goodbye channel (empty to disable)'))
    .addStringOption((o) => o.setName('message').setDescription('Message text').setMaxLength(1000)),
  async execute({ client, interaction }) {
    const settings = client.db.getGuild(interaction.guildId);
    const channel = interaction.options.getChannel('channel');
    const message = interaction.options.getString('message');
    if (!channel && !message) return err(interaction, 'Provide a channel and/or message.');
    if (channel) {
      settings.goodbye.channel = channel.id;
      settings.goodbye.enabled = true;
    }
    if (message) settings.goodbye.message = message;
    await client.db.save();
    return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Goodbye ${channel ? `set to <#${channel.id}>` : 'kept'}`)] });
  },
};
