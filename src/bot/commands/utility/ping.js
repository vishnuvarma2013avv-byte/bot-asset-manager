const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Utility',
  cooldown: 2,
  data: new SlashCommandBuilder().setName('ping').setDescription('Bot latency'),
  async execute({ client, interaction }) {
    const rt = Math.abs(Date.now() - interaction.createdTimestamp);
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary)
      .setTitle('🏓 Pong!')
      .setDescription(`**Gateway:** ${client.ws.ping}ms\n**Roundtrip:** ${rt}ms`);
    return interaction.reply({ embeds: [embed] });
  },
};
