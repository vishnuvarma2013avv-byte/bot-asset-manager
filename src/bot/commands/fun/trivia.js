const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { pick } = require('../../../utils/embed');

const QUESTIONS = [
  { q: 'Which planet has the most moons?', a: 'Saturn', options: ['Jupiter', 'Saturn', 'Neptune', 'Uranus'] },
  { q: 'What year was the first iPhone released?', a: '2007', options: ['2005', '2006', '2007', '2008'] },
  { q: 'How many hearts does an octopus have?', a: '3', options: ['1', '2', '3', '4'] },
  { q: 'What is the largest ocean on Earth?', a: 'Pacific', options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'] },
  { q: 'Which language runs natively in browsers?', a: 'JavaScript', options: ['Python', 'JavaScript', 'C++', 'Java'] },
  { q: 'What does "HTTP" stand for?', a: 'HyperText Transfer Protocol', options: ['HyperText Transfer Protocol', 'High Transfer Text Protocol', 'HyperTool Transfer Program', 'Hyperlink Text Protocol'] },
  { q: 'Which company created the Discord app?', a: 'Discord Inc.', options: ['Slack', 'Discord Inc.', 'Revolt', 'Telegram'] },
  { q: 'How many bits are in a byte?', a: '8', options: ['4', '8', '16', '32'] },
];

module.exports = {
  category: 'Fun',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('trivia').setDescription('Answer a trivia question (answer reveals in 10s)'),
  async execute({ client, interaction }) {
    const item = pick(QUESTIONS);
    const opts = [...item.options].sort(() => Math.random() - 0.5);
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('🧠 Trivia').setDescription(`**${item.q}**\n\n${opts.map((o, i) => `${['🇦', '🇧', '🇨', '🇩'][i]} ${o}`).join('\n')}`).setFooter({ text: 'Answer in 10 seconds…' });
    const msg = await interaction.reply({ embeds: [embed], fetchReply: true });
    setTimeout(() => {
      const reveal = new EmbedBuilder().setColor(client.config.colors.success).setTitle('🧠 Trivia — answer').setDescription(`**${item.q}**\n\n✅ **${item.a}**`);
      msg.edit({ embeds: [reveal] }).catch(() => {});
    }, 10000);
  },
};
