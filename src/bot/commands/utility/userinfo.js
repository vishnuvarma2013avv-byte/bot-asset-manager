const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Utility',
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('User information')
    .addUserOption((o) => o.setName('user').setDescription('Who to inspect')),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user') || interaction.user;
    const member = interaction.guild.members.cache.get(target.id);
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary)
      .setTitle(`👤 ${target.tag}`)
      .setThumbnail(target.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: 'ID', value: target.id, inline: true },
        { name: 'Account created', value: `<t:${Math.floor(target.createdTimestamp / 1000)}:R>`, inline: true },
        { name: 'Joined server', value: member ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : '—', inline: true },
        { name: 'Roles', value: member ? `${member.roles.cache.size - 1}` : '—', inline: true },
        { name: 'Bot', value: target.bot ? 'Yes' : 'No', inline: true },
      )
      .setFooter({ text: member ? `Nickname: ${member.nickname || '—'}` : '' });
    return interaction.reply({ embeds: [embed] });
  },
};
