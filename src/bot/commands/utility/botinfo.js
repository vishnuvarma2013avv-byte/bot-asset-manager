const { SlashCommandBuilder, EmbedBuilder, version: djsVersion } = require('discord.js');
const { fmtDuration } = require('../../../utils/embed');

module.exports = {
  category: 'Utility',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('botinfo').setDescription('About the bot'),
  async execute({ client, interaction }) {
    const users = client.guilds.cache.reduce((a, g) => a + g.memberCount, 0);
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary)
      .setTitle(`🤖 ${client.user.username}`)
      .setThumbnail(client.user.displayAvatarURL())
      .addFields(
        { name: 'Servers', value: `${client.guilds.cache.size}`, inline: true },
        { name: 'Users', value: `${users}`, inline: true },
        { name: 'Commands', value: `${client.commands.size}`, inline: true },
        { name: 'Uptime', value: fmtDuration(client.uptime), inline: true },
        { name: 'Ping', value: `${client.ws.ping}ms`, inline: true },
        { name: 'Memory', value: `${Math.round(process.memoryUsage().rss / 1024 / 1024)} MB`, inline: true },
        { name: 'Stack', value: `Node ${process.version} • discord.js ${djsVersion}`, inline: false },
      );
    const dashboard = client.config.dashboardUrl ? `\n[🌐 Dashboard](${client.config.dashboardUrl})` : '';
    embed.setDescription(`AI chat • music • automod • leveling • giveaways • tickets and more.${dashboard}`);
    return interaction.reply({ embeds: [embed] });
  },
};
