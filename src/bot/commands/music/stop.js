const { SlashCommandBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Music',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('stop').setDescription('Stop playback and disconnect'),
  async execute({ client, interaction }) {
    try {
      return await client.music.stop(client, interaction);
    } catch (e) {
      return err(interaction, e.message);
    }
  },
};
