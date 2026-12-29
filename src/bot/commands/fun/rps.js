const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { pick } = require('../../../utils/embed');

const CHOICES = ['rock', 'paper', 'scissors'];

module.exports = {
  category: 'Fun',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('rps')
    .setDescription('Rock paper scissors')
    .addStringOption((o) => o.setName('choice').setDescription('Your choice').setRequired(true).addChoices({ name: '🪨 Rock', value: 'rock' }, { name: '📄 Paper', value: 'paper' }, { name: '✂️ Scissors', value: 'scissors' })),
  async execute({ client, interaction }) {
    const user = interaction.options.getString('choice');
    const bot = pick(CHOICES);
    let result;
    if (user === bot) result = '🤝 Tie!';
    else if ((user === 'rock' && bot === 'scissors') || (user === 'paper' && bot === 'rock') || (user === 'scissors' && bot === 'paper')) result = '🎉 You win!';
    else result = '🤖 I win!';
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('✊ Rock Paper Scissors').setDescription(`You: **${user}** • Me: **${bot}**\n\n${result}`);
    return interaction.reply({ embeds: [embed] });
  },
};
