const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Utility',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('dashboard').setDescription('Link to the bot dashboard'),
  async execute({ client, interaction }) {
    const url = client.config.dashboardUrl;
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary)
      .setTitle('🌐 Dashboard')
      .setDescription(url ? `[Open the public dashboard](${url})\n\nConsole: \`${new URL('/console', url).href}\`` : 'No public dashboard URL configured. Set `DASHBOARD_URL` in `.env`.');
    return interaction.reply({ embeds: [embed] });
  },
};
