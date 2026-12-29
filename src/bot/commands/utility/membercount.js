const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Utility',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('membercount').setDescription('Member breakdown'),
  async execute({ client, interaction }) {
    const g = interaction.guild;
    const members = g.members.cache;
    const bots = members.filter((m) => m.user.bot).size;
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary)
      .setTitle('👥 Member count')
      .addFields(
        { name: 'Total', value: `${g.memberCount}`, inline: true },
        { name: 'Humans', value: `${g.memberCount - bots}`, inline: true },
        { name: 'Bots', value: `${bots}`, inline: true },
      );
    return interaction.reply({ embeds: [embed] });
  },
};
