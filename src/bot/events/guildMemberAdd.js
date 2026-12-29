const { EmbedBuilder } = require('discord.js');

function fill(template, member, guild) {
  return template
    .replaceAll('{user}', `${member}`)
    .replaceAll('{username}', member.user?.username || member.username)
    .replaceAll('{guild}', guild.name)
    .replaceAll('{count}', `${guild.memberCount}`);
}

module.exports = {
  name: 'guildMemberAdd',
  execute: async (client, member) => {
    const db = client.db;
    const settings = db.getGuild(member.guild.id);

    // autorole
    if (settings.autorole) {
      try {
        await member.roles.add(settings.autorole, 'Autorole');
      } catch (e) {
        client.logger.warn(`Autorole failed in ${member.guild.name}: ${e.message}`);
      }
    }

    // welcome
    if (settings.welcome.enabled && settings.welcome.channel) {
      const ch = member.guild.channels.cache.get(settings.welcome.channel);
      if (ch) {
        const embed = new EmbedBuilder()
          .setColor(client.config.colors.success)
          .setTitle('👋 Welcome!')
          .setDescription(fill(settings.welcome.message || '{user} joined **{guild}**!', member, member.guild))
          .setThumbnail(member.user.displayAvatarURL())
          .setFooter({ text: `Member #${member.guild.memberCount}` });
        ch.send({ embeds: [embed] }).catch(() => {});
      }
    }
  },
};
