const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { pick } = require('../../../utils/embed');

const TRUTHS = [
  'What\'s the most embarrassing song on your playlist?',
  'What\'s a lie you told that accidentally became true?',
  'Who in this server would you call at 3AM?',
  'What\'s your most useless talent?',
  'What\'s the pettiest reason you\'ve left a group chat?',
  'What did you Google last?',
  'What\'s a controversial food opinion you\'d defend?',
  'What\'s the longest you\'ve gone without showering?',
];

module.exports = {
  category: 'Fun',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('truth').setDescription('Truth question'),
  async execute({ client, interaction }) {
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('🟢 Truth').setDescription(pick(TRUTHS));
    return interaction.reply({ embeds: [embed] });
  },
};
