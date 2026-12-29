const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { fmtDuration } = require('../../../utils/embed');

module.exports = {
  category: 'Utility',
  cooldown: 2,
  data: new SlashCommandBuilder().setName('uptime').setDescription('Bot uptime'),
  async execute({ client, interaction }) {
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('⏱️ Uptime').setDescription(`**${fmtDuration(client.uptime)}**`);
    return interaction.reply({ embeds: [embed] });
  },
};
