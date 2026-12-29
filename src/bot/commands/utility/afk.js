const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Utility',
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('afk')
    .setDescription('Set or remove your AFK status')
    .addStringOption((o) => o.setName('reason').setDescription('Reason (leave empty to go back)')),
  async execute({ client, interaction }) {
    const user = client.db.getUser(interaction.user.id);
    const reason = interaction.options.getString('reason');
    if (reason === null || reason.trim() === '') {
      if (!user.afk) return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.warn).setDescription("You weren't AFK.")] });
      user.afk = null;
      await client.db.save();
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription('✅ Welcome back! AFK removed.')] });
    }
    user.afk = { reason: reason.trim(), since: Date.now() };
    await client.db.save();
    return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.primary).setDescription(`💤 You're now AFK: ${reason.trim()}`)] });
  },
};
