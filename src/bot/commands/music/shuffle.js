const { SlashCommandBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Music',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('shuffle').setDescription('Shuffle the queue'),
  async execute({ client, interaction }) {
    try {
      return await client.music.shuffle(client, interaction);
    } catch (e) {
      return err(interaction, e.message);
    }
  },
};
