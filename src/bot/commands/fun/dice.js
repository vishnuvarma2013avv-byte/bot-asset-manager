const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Fun',
  cooldown: 2,
  data: new SlashCommandBuilder()
    .setName('dice')
    .setDescription('Roll dice')
    .addIntegerOption((o) => o.setName('sides').setDescription('Sides (default 6)').setMinValue(2).setMaxValue(1000))
    .addIntegerOption((o) => o.setName('count').setDescription('How many (default 1)').setMinValue(1).setMaxValue(20)),
  async execute({ client, interaction }) {
    const sides = interaction.options.getInteger('sides') || 6;
    const count = interaction.options.getInteger('count') || 1;
    const rolls = Array.from({ length: count }, () => 1 + Math.floor(Math.random() * sides));
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary)
      .setTitle('🎲 Dice roll')
      .setDescription(`**${rolls.join(' · ')}**\n${count > 1 ? `Total: **${rolls.reduce((a, b) => a + b, 0)}**` : ''}`)
      .setFooter({ text: `${count}d${sides}` });
    return interaction.reply({ embeds: [embed] });
  },
};
