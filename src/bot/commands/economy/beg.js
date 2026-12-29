const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { fmtDuration } = require('../../../utils/embed');

const COOLDOWN = 30000;

module.exports = {
  category: 'Economy',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('beg').setDescription('Beg for coins (risky, 30s cooldown)'),
  async execute({ client, interaction }) {
    const user = client.db.getUser(interaction.user.id);
    const left = user.lastBeg + COOLDOWN - Date.now();
    if (left > 0) return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.warn).setDescription(`🙏 You already begged — try again in **${fmtDuration(left)}**.`)] });
    user.lastBeg = Date.now();
    const luck = Math.random();
    let text;
    if (luck < 0.25) {
      const loss = Math.min(user.coins, 50 + Math.floor(Math.random() * 100));
      user.coins -= loss;
      text = `A passing bot sprayed you with water 💦 You dropped **${loss}** 🪙`;
    } else {
      const gain = 20 + Math.floor(Math.random() * 130);
      user.coins += gain;
      text = `A generous stranger donated **${gain}** 🪙`;
    }
    await client.db.save();
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('🙏 Begging results').setDescription(text).setFooter({ text: `Balance: ${user.coins.toLocaleString()} 🪙` });
    return interaction.reply({ embeds: [embed] });
  },
};
