const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Utility',
  permissions: [PermissionFlagsBits.ManageMessages],
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('say')
    .setDescription('Make the bot send a message in this channel')
    .addStringOption((o) => o.setName('text').setDescription('What to say').setRequired(true)),
  async execute({ client, interaction }) {
    const text = interaction.options.getString('text');
    if (text.includes('@everyone') || text.includes('@here')) {
      if (!interaction.member.permissions.has(PermissionFlagsBits.MentionEveryone)) {
        return err(interaction, 'You cannot use @everyone/@here.');
      }
    }
    await interaction.channel.send(text);
    return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription('✅ Message sent.')] }).then((m) => setTimeout(() => m.delete().catch(() => {}), 2500));
  },
};
