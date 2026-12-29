const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Utility',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('snipe').setDescription('Show the last deleted message in this channel'),
  async execute({ client, interaction }) {
    const { snipes } = require('../../events/messageDelete');
    const s = snipes.get(interaction.channelId);
    if (!s) return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.warn).setDescription('🕸️ No deleted messages to snipe here.')] });
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary)
      .setAuthor({ name: s.author, iconURL: client.users.cache.get(s.id)?.displayAvatarURL() })
      .setDescription(s.content)
      .setFooter({ text: `Deleted <t:${Math.floor(s.at / 1000)}:R>` });
    if (s.attachments?.length) embed.setImage(s.attachments[0]);
    return interaction.reply({ embeds: [embed] });
  },
};
