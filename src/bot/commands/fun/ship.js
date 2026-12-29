const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Fun',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('ship')
    .setDescription('Ship two people together')
    .addUserOption((o) => o.setName('user1').setDescription('First person').setRequired(true))
    .addUserOption((o) => o.setName('user2').setDescription('Second person')),
  async execute({ client, interaction }) {
    const u1 = interaction.options.getUser('user1');
    const u2 = interaction.options.getUser('user2') || interaction.user;
    const seed = (u1.id + u2.id).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const score = seed % 101;
    const name = (u1.username.slice(0, Math.ceil(u1.username.length / 2)) || u1.username) + (u2.username.slice(Math.floor(u2.username.length / 2)) || '');
    const verdict = score > 80 ? '💘 True love incoming!' : score > 50 ? '🥰 There\'s potential…' : score > 25 ? '😬 Complicated.' : '💀 Disaster waiting to happen.';
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('💞 Ship meter').setDescription(`**${u1.username}** + **${u2.username}** = **${name}**\nCompatibility: **${score}%** ${'💚'.repeat(Math.max(1, Math.round(score / 20)))}\n${verdict}`);
    return interaction.reply({ embeds: [embed] });
  },
};
