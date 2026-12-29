const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err, fmtDuration, pick } = require('../../../utils/embed');

const JOBS = [
  'debugged a production server', 'trained a neural net', 'delivered 400 pizzas', 'streamed for 9 hours',
  'fixed a merge conflict at 3AM', 'wrote documentation nobody reads', 'watered the office plants',
  'moderated a toxic chat', 'designed a logo in MS Paint', 'taught a cat JavaScript',
];
const COOLDOWN = 3600000;

module.exports = {
  category: 'Economy',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('work').setDescription('Work for coins (1h cooldown)'),
  async execute({ client, interaction }) {
    const user = client.db.getUser(interaction.user.id);
    const left = user.lastWork + COOLDOWN - Date.now();
    if (left > 0) return err(interaction, `You're tired — work again in **${fmtDuration(left)}**.`);
    const pay = 200 + Math.floor(Math.random() * 401);
    user.coins += pay;
    user.lastWork = Date.now();
    await client.db.save();
    const embed = new EmbedBuilder().setColor(client.config.colors.success).setTitle('💼 Work complete').setDescription(`You ${pick(JOBS)} and earned **${pay}** 🪙\nBalance: **${user.coins.toLocaleString()}**`);
    return interaction.reply({ embeds: [embed] });
  },
};
