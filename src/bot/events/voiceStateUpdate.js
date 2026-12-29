const { getQueue } = require('../music/manager');

const aloneTimers = new Map();

module.exports = {
  name: 'voiceStateUpdate',
  execute: (client, oldState, newState) => {
    const guildId = oldState.guild.id;

    // bot disconnected -> drop queue
    if (oldState.id === client.user.id && oldState.channelId && !newState.channelId) {
      const q = getQueue(guildId);
      if (q) {
        require('../music/manager').destroy(q);
      }
      return;
    }

    // bot alone in a channel -> leave after 60s
    const q = getQueue(guildId);
    if (!q?.connection) return;
    const channel = oldState.channel || newState.channel;
    if (!channel || channel.id !== q.connection.joinConfig.channelId) return;
    const humans = channel.members.filter((m) => !m.user.bot).size;
    if (humans === 0) {
      if (!aloneTimers.has(guildId)) {
        aloneTimers.set(
          guildId,
          setTimeout(() => {
            aloneTimers.delete(guildId);
            const q2 = getQueue(guildId);
            if (!q2?.connection) return;
            const ch = q2.connection.joinConfig.channelId
              ? client.channels.cache.get(q2.connection.joinConfig.channelId)
              : null;
            const stillAlone = ch ? ch.members.filter((m) => !m.user.bot).size === 0 : true;
            if (stillAlone) {
              const tc = q2.textChannel;
              if (tc) tc.send('👋 Everyone left — disconnecting.').catch(() => {});
              require('../music/manager').destroy(q2);
            }
          }, 60000)
        );
      }
    } else if (aloneTimers.has(guildId)) {
      clearTimeout(aloneTimers.get(guildId));
      aloneTimers.delete(guildId);
    }
  },
};
