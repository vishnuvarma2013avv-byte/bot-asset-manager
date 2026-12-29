const { SlashCommandBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Music',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('resume').setDescription('Resume playback'),
  async execute({ client, interaction }) {
    try {
      return await client.music.resume(client, interaction);
    } catch (e) {
      return err(interaction, e.message);
    }
  },
};
