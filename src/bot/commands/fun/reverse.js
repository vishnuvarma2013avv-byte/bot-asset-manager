const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Fun',
  cooldown: 2,
  data: new SlashCommandBuilder()
    .setName('reverse')
    .setDescription('Reverse some text')
    .addStringOption((o) => o.setName('text').setDescription('Text to reverse').setRequired(true)),
  async execute({ client, interaction }) {
    const text = interaction.options.getString('text');
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('🔄 Reversed').setDescription(text.split('').reverse().join(''));
    return interaction.reply({ embeds: [embed] });
  },
};
