const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Utility',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('banner')
    .setDescription("Show a user's profile banner")
    .addUserOption((o) => o.setName('user').setDescription('Who')),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user') || interaction.user;
    const full = await client.users.fetch(target.id, { force: true }).catch(() => target);
    const url = full.bannerURL({ size: 1024, dynamic: true });
    if (!url) return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.warn).setDescription(`${target.tag} has no banner.`)] });
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle(`🖼️ ${target.tag}`).setImage(url);
    return interaction.reply({ embeds: [embed] });
  },
};
