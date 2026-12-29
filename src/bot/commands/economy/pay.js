const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Economy',
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('pay')
    .setDescription('Send coins to another user')
    .addUserOption((o) => o.setName('user').setDescription('Who to pay').setRequired(true))
    .addIntegerOption((o) => o.setName('amount').setDescription('Amount').setRequired(true).setMinValue(1)),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user');
    const amount = interaction.options.getInteger('amount');
    if (target.bot) return err(interaction, "You can't pay bots.");
    if (target.id === interaction.user.id) return err(interaction, "You can't pay yourself.");
    const from = client.db.getUser(interaction.user.id);
    if (from.coins < amount) return err(interaction, `You only have **${from.coins.toLocaleString()}** 🪙.`);
    const to = client.db.getUser(target.id);
    from.coins -= amount;
    to.coins += amount;
    await client.db.save();
    const embed = new EmbedBuilder().setColor(client.config.colors.success).setTitle('💸 Payment sent').setDescription(`You paid **${target.username}** **${amount.toLocaleString()}** 🪙`);
    return interaction.reply({ embeds: [embed] });
  },
};
