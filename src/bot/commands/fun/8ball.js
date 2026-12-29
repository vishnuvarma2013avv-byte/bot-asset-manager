const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err, pick } = require('../../../utils/embed');

const ANSWERS = [
  '✅ It is certain.', '✅ Without a doubt.', '✅ Yes, definitely.', '✅ Most likely.', '✅ Signs point to yes.',
  '🤔 Ask again later.', '🤔 Better not tell you now.', '🤔 Cannot predict now.', '🤔 Concentrate and ask again.',
  '❌ Don\'t count on it.', '❌ My reply is no.', '❌ Outlook not so good.', '❌ Very doubtful.',
];

module.exports = {
  category: 'Fun',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('8ball')
    .setDescription('Ask the magic 8-ball')
    .addStringOption((o) => o.setName('question').setDescription('Your question').setRequired(true)),
  async execute({ client, interaction }) {
    const q = interaction.options.getString('question');
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('🎱 Magic 8-Ball').addFields({ name: 'You asked', value: q }, { name: 'Answer', value: pick(ANSWERS) });
    return interaction.reply({ embeds: [embed] });
  },
};
