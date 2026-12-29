const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err, truncate } = require('../../../utils/embed');

module.exports = {
  category: 'Moderation',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('warnings')
    .setDescription("Show a member's warnings in this server")
    .addUserOption((o) => o.setName('user').setDescription('Who to check')),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user') || interaction.user;
    const user = client.db.getUser(target.id);
    const warns = user.warnings[interaction.guildId] || [];
    if (!warns.length) {
      const embed = new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ **${target.tag}** has no warnings in this server.`);
      return interaction.reply({ embeds: [embed] });
    }
    const lines = warns.slice(-10).map((w, i) => `**${i + 1}.** ${w.reason} — <@${w.by}> (<t:${Math.floor(w.at / 1000)}:R>)`);
    const embed = new EmbedBuilder().setColor(client.config.colors.warn).setTitle(`⚠️ Warnings for ${target.tag} (${warns.length})`).setDescription(lines.join('\n'));
    return interaction.reply({ embeds: [embed] });
  },
};
