const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Utility',
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('suggest')
    .setDescription('Submit a suggestion')
    .addStringOption((o) => o.setName('text').setDescription('Your suggestion').setRequired(true)),
  async execute({ client, interaction }) {
    const text = interaction.options.getString('text');
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary)
      .setTitle('💡 Suggestion')
      .setDescription(text)
      .setFooter({ text: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() });
    const msg = await interaction.reply({ embeds: [embed], fetchReply: true });
    await msg.react('👍').catch(() => {});
    await msg.react('👎').catch(() => {});
  },
};
