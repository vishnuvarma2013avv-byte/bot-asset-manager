const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { pick } = require('../../../utils/embed');

const JOKES = [
  'I told my computer I needed a break… now it won\'t stop showing me KitKat ads.',
  'Why do programmers prefer dark mode? Because light attracts bugs.',
  'I would tell you a UDP joke, but you might not get it.',
  'There are only 10 kinds of people: those who understand binary and those who don\'t.',
  'I\'m reading a book on anti-gravity. It\'s impossible to put down.',
  'Why did the developer go broke? Because he used up all his cache.',
  'A SQL query walks into a bar, sees two tables and asks… "Mind if I JOIN you?"',
  'Why did the JavaScript developer go to therapy? He had too many unresolved promises.',
  'What do you call 8 hobbits? A hobbyte.',
  'I don\'t always test my code… but when I do, I do it in production.',
];

module.exports = {
  category: 'Fun',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('joke').setDescription('Tell a random joke'),
  async execute({ client, interaction }) {
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('😂 Joke').setDescription(pick(JOKES));
    return interaction.reply({ embeds: [embed] });
  },
};
