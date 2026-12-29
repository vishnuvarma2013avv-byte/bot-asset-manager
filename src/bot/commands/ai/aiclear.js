const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'AI',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('aiclear').setDescription('Clear your AI conversation history'),
  async execute({ client, interaction }) {
    await client.ai.clearHistory(interaction.guildId || 'dm', interaction.channelId, interaction.user.id);
    const embed = new EmbedBuilder().setColor(client.config.colors.success).setDescription('🧹 Your AI conversation history was cleared.');
    return interaction.reply({ embeds: [embed] });
  },
};
