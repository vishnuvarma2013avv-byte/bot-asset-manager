const { handleInteraction } = require('../commandHandler');

module.exports = {
  name: 'interactionCreate',
  execute: async (client, interaction) => {
    await handleInteraction(interaction);
  },
};
