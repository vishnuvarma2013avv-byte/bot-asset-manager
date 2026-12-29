const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Fun',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('howgay')
    .setDescription('🏳️‍🌈 Random fun percentage')
    .addUserOption((o) => o.setName('user').setDescription('Who to check')),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user') || interaction.user;
    const score = (parseInt(target.id.slice(-4), 10) || 1) % 101;
    const embed = new EmbedBuilder().setColor(0xff69b4).setTitle('🏳️‍🌈 Gay meter').setDescription(`**${target.username}** is **${score}%** gay 🌈`);
    return interaction.reply({ embeds: [embed] });
  },
};
