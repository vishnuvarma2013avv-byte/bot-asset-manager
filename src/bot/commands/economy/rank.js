const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { bar } = require('../../../utils/embed');

function levelOf(gxp) {
  return Math.floor(Math.sqrt((gxp || 0) / 100));
}

module.exports = {
  category: 'Leveling',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('rank')
    .setDescription('Show your rank in this server')
    .addUserOption((o) => o.setName('user').setDescription('Who to check')),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user') || interaction.user;
    const user = client.db.getUser(target.id);
    const gxp = user.gxp?.[interaction.guildId] || 0;
    const level = levelOf(gxp);
    const cur = gxp - level * level * 100;
    const needed = 100 * (2 * level + 1);
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary)
      .setTitle(`⭐ ${target.username}`)
      .setThumbnail(target.displayAvatarURL())
      .addFields(
        { name: 'Level', value: `**${level}**`, inline: true },
        { name: 'Server XP', value: `**${gxp}**`, inline: true },
        { name: 'Messages', value: `**${user.messages || 0}**`, inline: true },
        { name: 'Progress', value: `${bar(cur, needed)} ${cur}/${needed} XP`, inline: false },
      );
    return interaction.reply({ embeds: [embed] });
  },
};
module.exports.levelOf = levelOf;
