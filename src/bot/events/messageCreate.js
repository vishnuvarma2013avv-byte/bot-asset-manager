const { EmbedBuilder } = require('discord.js');

const xpCd = new Map(); // userId -> timestamp

module.exports = {
  name: 'messageCreate',
  execute: async (client, message) => {
    if (!message.guild || message.author.bot) return;
    const db = client.db;
    const user = db.getUser(message.author.id);
    if (user.blacklisted && !client.isOwner(user.id)) return;
    const settings = db.getGuild(message.guild.id);

    // ---- returning from AFK ----
    if (user.afk) {
      user.afk = null;
      db.save();
      message.reply(`Welcome back ${message.author}! Your AFK status was removed.`).catch(() => {});
    }

    // ---- XP / levels ----
    const now = Date.now();
    if (now - (xpCd.get(message.author.id) || 0) > 20000) {
      xpCd.set(message.author.id, now);
      const gain = 10 + Math.floor(Math.random() * 11);
      if (!user.gxp) user.gxp = {};
      user.gxp[message.guildId] = (user.gxp[message.guildId] || 0) + gain;
      const before = Math.floor(Math.sqrt((user.gxp[message.guildId] || 0) / 100));
      user.xp += gain;
      user.messages += 1;
      const after = Math.floor(Math.sqrt((user.gxp[message.guildId] || 0) / 100));
      if (after > before) {
        user.level = after;
        db.save();
        if (settings.ai.channel !== message.channelId) {
          const embed = new EmbedBuilder()
            .setColor(client.config.colors.success)
            .setDescription(`🎉 ${message.author} reached **level ${after}**!`);
          message.channel.send({ embeds: [embed] }).catch(() => {});
        }
      } else {
        db.save();
      }
    }

    // ---- automod ----
    await client.automod.check(client, message);

    // ---- AI auto-reply channel ----
    if (settings.ai.channel === message.channelId && !message.content.startsWith('/')) {
      const prompt = message.content.replace(/<@!?\d+>/g, '').trim() || 'hi';
      try {
        const reply = await client.ai.chat({
          guildId: message.guild.id,
          channelId: message.channelId,
          userId: message.author.id,
          prompt,
        });
        await message.reply(String(reply).slice(0, 1950));
      } catch (e) {
        client.logger.error('AI channel reply failed:', e.message);
      }
      return;
    }

    // ---- AFK mentions ----
    for (const [, mentioned] of message.mentions.users) {
      if (mentioned.bot || mentioned.id === message.author.id) continue;
      const t = db.getUser(mentioned.id);
      if (t.afk) {
        message.reply(`💤 ${mentioned} is AFK${t.afk.reason ? `: ${t.afk.reason}` : ''}`).catch(() => {});
      }
    }
  },
};
