const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err, fmtDuration } = require('../../../utils/embed');

const COOLDOWN = 20000;

module.exports = {
  category: 'Economy',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('gamble')
    .setDescription('Gamble coins (45% win chance, double or nothing)')
    .addIntegerOption((o) => o.setName('amount').setDescription('Amount to bet').setRequired(true).setMinValue(10)),
  async execute({ client, interaction }) {
    const user = client.db.getUser(interaction.user.id);
    const left = user.lastGamble + COOLDOWN - Date.now();
    if (left > 0) return err(interaction, `Wait **${fmtDuration(left)}** before gambling again.`);
    const amount = interaction.options.getInteger('amount');
    if (user.coins < amount) return err(interaction, `You only have **${user.coins.toLocaleString()}** 🪙.`);
    user.lastGamble = Date.now();
    const win = Math.random() < 0.45;
    user.coins += win ? amount : -amount;
    await client.db.save();
    const embed = win
      ? new EmbedBuilder().setColor(client.config.colors.success).setTitle('🎰 You win!').setDescription(`+**${amount.toLocaleString()}** 🪙`)
      : new EmbedBuilder().setColor(client.config.colors.error).setTitle('🎰 You lost!').setDescription(`-**${amount.toLocaleString()}** 🪙`);
    embed.setFooter({ text: `Balance: ${user.coins.toLocaleString()} 🪙` });
    return interaction.reply({ embeds: [embed] });
  },
};
