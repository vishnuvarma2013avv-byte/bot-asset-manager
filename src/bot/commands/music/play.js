const { SlashCommandBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Music',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Play a song or YouTube URL (comma-separate for multiple)')
    .addStringOption((o) => o.setName('query').setDescription('Song name or YouTube URL').setRequired(true)),
  async execute({ client, interaction }) {
    await interaction.deferReply();
    try {
      await client.music.play(client, interaction, interaction.options.getString('query'));
    } catch (e) {
      return err(interaction, e.message);
    }
  },
};
