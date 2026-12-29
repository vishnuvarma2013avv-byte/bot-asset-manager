const snipes = new Map(); // channelId -> {author, content, at, attachments}

module.exports = {
  name: 'messageDelete',
  execute: (client, message) => {
    if (!message.guild || message.author?.bot) return;
    snipes.set(message.channelId, {
      author: message.author.tag,
      id: message.author.id,
      content: message.content || '(embed/attachment)',
      at: Date.now(),
      attachments: [...(message.attachments?.values?.() || [])].map((a) => a.url),
    });
    if (snipes.size > 200) {
      const first = snipes.keys().next().value;
      snipes.delete(first);
    }
  },
};

module.exports.snipes = snipes;
