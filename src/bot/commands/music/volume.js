const { SlashCommandBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Music',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('volume')
    .setDescription('Set playback volume (1-100)')
    .addIntegerOption((o) => o.setName('level').setDescription('Volume %').setRequired(true).setMinValue(1).setMaxValue(100)),
  async execute({ client, interaction }) {
    try {
      return await client.music.setVolume(client, interaction, interaction.options.getInteger('level'));
    } catch (e) {
      return err(interaction, e.message);
    }
  },
};
