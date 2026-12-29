const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Utility',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('serverinfo').setDescription('Server information'),
  async execute({ client, interaction }) {
    const g = interaction.guild;
    const owner = await g.fetchOwner().catch(() => null);
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary)
      .setTitle(`📊 ${g.name}`)
      .setThumbnail(g.iconURL({ size: 256 }))
      .addFields(
        { name: 'Owner', value: owner ? `${owner.user.tag}` : '—', inline: true },
        { name: 'Created', value: `<t:${Math.floor(g.createdTimestamp / 1000)}:R>`, inline: true },
        { name: 'Members', value: `${g.memberCount}`, inline: true },
        { name: 'Channels', value: `${g.channels.cache.size}`, inline: true },
        { name: 'Roles', value: `${g.roles.cache.size}`, inline: true },
        { name: 'Boosts', value: `${g.premiumSubscriptionCount || 0} (tier ${g.premiumTier || 0})`, inline: true },
      )
      .setFooter({ text: `ID: ${g.id}` });
    return interaction.reply({ embeds: [embed] });
  },
};
