const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err, truncate } = require('../../../utils/embed');

module.exports = {
  category: 'AI',
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('ask')
    .setDescription('Ask the AI anything')
    .addStringOption((o) => o.setName('question').setDescription('Your question').setRequired(true)),
  async execute({ client, interaction }) {
    const question = interaction.options.getString('question');
    await interaction.deferReply();
    try {
      const answer = await client.ai.chat({
        guildId: interaction.guildId || 'dm',
        channelId: interaction.channelId,
        userId: interaction.user.id,
        prompt: question,
      });
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.primary)
        .setTitle('🧠 Nova AI')
        .setDescription(truncate(answer, 3500))
        .setFooter({ text: client.ai.getModel() + (client.config.ai.apiKey ? '' : ' • offline brain') });
      return interaction.editReply({ embeds: [embed] });
    } catch (e) {
      return err(interaction, e.message);
    }
  },
};
