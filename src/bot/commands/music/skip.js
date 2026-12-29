const { SlashCommandBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Music',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('skip').setDescription('Skip the current track'),
  async execute({ client, interaction }) {
    try {
      return await client.music.skip(client, interaction);
    } catch (e) {
      return err(interaction, e.message);
    }
  },
};
