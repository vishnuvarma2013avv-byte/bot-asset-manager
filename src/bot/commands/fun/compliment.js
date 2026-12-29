const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { pick } = require('../../../utils/embed');

const COMPLIMENTS = [
  'You light up every channel you walk into ✨',
  'Your vibe is absolutely unmatched.',
  'You have the kind of energy people write songs about.',
  'Somewhere out there, a group of friends is brighter because of you.',
  'You\'re proof that awesome comes in all forms.',
  'If you were a bot command, you\'d be `/help` — everybody needs you.',
  'Your creativity is genuinely inspiring.',
];

module.exports = {
  category: 'Fun',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('compliment')
    .setDescription('Send someone a compliment')
    .addUserOption((o) => o.setName('user').setDescription('Who to compliment')),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user') || interaction.user;
    const embed = new EmbedBuilder().setColor(client.config.colors.success).setTitle('💐 Compliment').setDescription(`${target}, ${pick(COMPLIMENTS)}`);
    return interaction.reply({ embeds: [embed] });
  },
};
