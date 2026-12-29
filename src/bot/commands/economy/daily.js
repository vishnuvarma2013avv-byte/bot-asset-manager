const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err, fmtDuration } = require('../../../utils/embed');

const COOLDOWN = 24 * 3600000;

module.exports = {
  category: 'Economy',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('daily').setDescription('Claim your daily coins'),
  async execute({ client, interaction }) {
    const user = client.db.getUser(interaction.user.id);
    const left = user.lastDaily + COOLDOWN - Date.now();
    if (left > 0) return err(interaction, `Come back in **${fmtDuration(left)}**.`);
    const amount = 1000 + Math.floor(Math.random() * 1001);
    user.coins += amount;
    user.lastDaily = Date.now();
    await client.db.save();
    const embed = new EmbedBuilder().setColor(client.config.colors.success).setTitle('📅 Daily reward').setDescription(`You received **${amount.toLocaleString()}** 🪙\nNew balance: **${user.coins.toLocaleString()}**`);
    return interaction.reply({ embeds: [embed] });
  },
};
