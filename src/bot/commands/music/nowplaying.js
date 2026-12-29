const { SlashCommandBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Music',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('nowplaying').setDescription('Show the current track'),
  async execute({ client, interaction }) {
    try {
      return await client.music.nowPlaying(client, interaction);
    } catch (e) {
      return err(interaction, e.message);
    }
  },
};
