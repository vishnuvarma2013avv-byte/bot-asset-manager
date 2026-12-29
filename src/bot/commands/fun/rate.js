const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Fun',
  cooldown: 2,
  data: new SlashCommandBuilder()
    .setName('rate')
    .setDescription('Rate something 0-100')
    .addStringOption((o) => o.setName('thing').setDescription('What to rate').setRequired(true)),
  async execute({ client, interaction }) {
    const thing = interaction.options.getString('thing');
    const score = Math.floor(Math.random() * 101);
    const comment = score > 80 ? 'Absolute unit 🔥' : score > 50 ? 'Solid, honestly.' : score > 25 ? 'Mid, no cap.' : 'Yikes. 🗑️';
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('📈 Rater 3000').setDescription(`**${thing}** scores **${score}/100**\n${comment}`);
    return interaction.reply({ embeds: [embed] });
  },
};
