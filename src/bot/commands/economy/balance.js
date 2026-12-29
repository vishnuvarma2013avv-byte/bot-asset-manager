const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Economy',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('balance')
    .setDescription('Check coin balance')
    .addUserOption((o) => o.setName('user').setDescription('Who to check')),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user') || interaction.user;
    const user = client.db.getUser(target.id);
    const embed = new EmbedBuilder().setColor(client.config.colors.success).setTitle(`🪙 ${target.username}`).setDescription(`Balance: **${user.coins.toLocaleString()}** coins`);
    return interaction.reply({ embeds: [embed] });
  },
};
