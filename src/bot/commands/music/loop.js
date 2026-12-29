const { SlashCommandBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Music',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('loop').setDescription('Toggle loop mode'),
  async execute({ client, interaction }) {
    try {
      return await client.music.toggleLoop(client, interaction);
    } catch (e) {
      return err(interaction, e.message);
    }
  },
};
