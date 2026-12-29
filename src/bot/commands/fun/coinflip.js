const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Fun',
  cooldown: 2,
  data: new SlashCommandBuilder().setName('coinflip').setDescription('Flip a coin'),
  async execute({ client, interaction }) {
    const result = Math.random() < 0.5 ? '🪙 Heads' : '🪙 Tails';
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('Coin flip').setDescription(`The coin spins… **${result}**`);
    return interaction.reply({ embeds: [embed] });
  },
};
