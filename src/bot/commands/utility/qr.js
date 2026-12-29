const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const QRCode = require('qrcode');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Utility',
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('qr')
    .setDescription('Generate a QR code')
    .addStringOption((o) => o.setName('text').setDescription('Text or URL to encode').setRequired(true)),
  async execute({ client, interaction }) {
    const text = interaction.options.getString('text');
    if (text.length > 1000) return err(interaction, 'Keep it under 1000 characters.');
    await interaction.deferReply();
    try {
      const buffer = await QRCode.toBuffer(text, { width: 512, margin: 2 });
      const attachment = new AttachmentBuilder(buffer, { name: 'qr.png' });
      return interaction.editReply({ files: [attachment] });
    } catch (e) {
      return err(interaction, e.message);
    }
  },
};
