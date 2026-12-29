const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Utility',
  permissions: [PermissionFlagsBits.ManageMessages],
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('embed')
    .setDescription('Send a custom embed')
    .addStringOption((o) => o.setName('title').setDescription('Embed title').setRequired(true))
    .addStringOption((o) => o.setName('description').setDescription('Embed body').setRequired(true))
    .addStringOption((o) => o.setName('color').setDescription('Hex color, e.g. #5865F2'))
    .addStringOption((o) => o.setName('footer').setDescription('Footer text')),
  async execute({ client, interaction }) {
    const title = interaction.options.getString('title');
    const description = interaction.options.getString('description');
    const colorRaw = interaction.options.getString('color');
    let color = client.config.colors.primary;
    if (colorRaw) {
      const hex = colorRaw.replace('#', '');
      if (!/^[0-9a-fA-F]{6}$/.test(hex)) return err(interaction, 'Color must be a 6-digit hex like #5865F2.');
      color = parseInt(hex, 16);
    }
    const embed = new EmbedBuilder().setColor(color).setTitle(title).setDescription(description);
    const footer = interaction.options.getString('footer');
    if (footer) embed.setFooter({ text: footer });
    await interaction.channel.send({ embeds: [embed] });
    return interaction.reply({ content: '✅ Embed sent.', ephemeral: true });
  },
};
