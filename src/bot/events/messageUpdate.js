module.exports = {
  name: 'messageUpdate',
  execute: async (client, oldMsg, newMsg) => {
    if (!newMsg.guild || newMsg.author?.bot) return;
    if (newMsg.content && newMsg.content !== oldMsg.content) {
      await client.automod.check(client, newMsg);
    }
  },
};
