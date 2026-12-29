const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Owner',
  ownerOnly: true,
  cooldown: 60,
  data: new SlashCommandBuilder().setName('shutdown').setDescription('Shut the bot down (owner only)'),
  async execute({ client, interaction }) {
    const embed = new EmbedBuilder().setColor(client.config.colors.warn).setDescription('🛑 Shutting down…');
    await interaction.reply({ embeds: [embed] }).catch(() => {});
    setTimeout(() => {
      client.destroy();
      process.exit(0);
    }, 1500);
  },
};
