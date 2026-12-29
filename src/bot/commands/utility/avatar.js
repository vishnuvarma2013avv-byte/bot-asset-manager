const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Utility',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription("Show a user's avatar")
    .addUserOption((o) => o.setName('user').setDescription('Who')),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user') || interaction.user;
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary)
      .setTitle(`🖼️ ${target.tag}`)
      .setImage(target.displayAvatarURL({ size: 1024, extension: 'png' }));
    return interaction.reply({ embeds: [embed] });
  },
};
