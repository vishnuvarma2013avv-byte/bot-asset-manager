const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Utility',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('channelinfo')
    .setDescription('Channel information')
    .addChannelOption((o) => o.setName('channel').setDescription('Which channel')),
  async execute({ client, interaction }) {
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary)
      .setTitle(`#️⃣ ${channel.name}`)
      .addFields(
        { name: 'ID', value: channel.id, inline: true },
        { name: 'Type', value: `${channel.type}`, inline: true },
        { name: 'Position', value: `${channel.position ?? '—'}`, inline: true },
        { name: 'Created', value: `<t:${Math.floor(channel.createdTimestamp / 1000)}:R>`, inline: true },
        { name: 'NSFW', value: channel.nsfw ? 'Yes' : 'No', inline: true },
      );
    if (channel.topic) embed.setDescription(channel.topic);
    return interaction.reply({ embeds: [embed] });
  },
};
