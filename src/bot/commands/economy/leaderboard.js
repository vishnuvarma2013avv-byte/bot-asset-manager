const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { levelOf } = require('./rank');

module.exports = {
  category: 'Leveling',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('leaderboard').setDescription('Top 10 members by XP in this server'),
  async execute({ client, interaction }) {
    const rows = Object.entries(client.db.data.users)
      .map(([id, u]) => ({ id, gxp: u.gxp?.[interaction.guildId] || 0 }))
      .filter((r) => r.gxp > 0)
      .sort((a, b) => b.gxp - a.gxp)
      .slice(0, 10);
    if (!rows.length) {
      const embed = new EmbedBuilder().setColor(client.config.colors.warn).setDescription('No XP recorded yet — start chatting!');
      return interaction.reply({ embeds: [embed] });
    }
    const lines = rows.map((r, i) => {
      const medal = ['🥇', '🥈', '🥉'][i] || `**${i + 1}.**`;
      const name = client.users.cache.get(r.id)?.username || `<@${r.id}>`;
      return `${medal} ${name} — lvl **${levelOf(r.gxp)}** (${r.gxp} XP)`;
    });
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('🏆 Leaderboard').setDescription(lines.join('\n'));
    return interaction.reply({ embeds: [embed] });
  },
};
