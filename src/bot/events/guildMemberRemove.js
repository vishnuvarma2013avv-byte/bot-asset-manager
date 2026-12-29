const { EmbedBuilder } = require('discord.js');

function fill(template, member, guild) {
  return template
    .replaceAll('{user}', `${member.user?.tag || member.user?.username || 'Someone'}`)
    .replaceAll('{username}', member.user?.username || 'Someone')
    .replaceAll('{guild}', guild.name)
    .replaceAll('{count}', `${guild.memberCount}`);
}

module.exports = {
  name: 'guildMemberRemove',
  execute: (client, member) => {
    const settings = client.db.getGuild(member.guild.id);
    if (!settings.goodbye.enabled || !settings.goodbye.channel) return;
    const ch = member.guild.channels.cache.get(settings.goodbye.channel);
    if (!ch) return;
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.error)
      .setTitle('👋 Goodbye')
      .setDescription(fill(settings.goodbye.message || '{user} left **{guild}**.', member, member.guild));
    ch.send({ embeds: [embed] }).catch(() => {});
  },
};
