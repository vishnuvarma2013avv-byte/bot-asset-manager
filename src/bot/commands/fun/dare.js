const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { pick } = require('../../../utils/embed');

const DARES = [
  'Send a message to the 5th person in your DM list.',
  'Set your status to "offline" for the next hour.',
  'Rename yourself with an emoji for 10 minutes.',
  'Send your most-used meme in general chat.',
  'Type your next message using only emojis.',
  'Compliment a random server member out loud (in chat).',
  'Post a selfie in the photo channel.',
  'Speak in third person for the next 10 minutes.',
];

module.exports = {
  category: 'Fun',
  cooldown: 3,
  data: new SlashCommandBuilder().setName('dare').setDescription('Dare challenge'),
  async execute({ client, interaction }) {
    const embed = new EmbedBuilder().setColor(client.config.colors.error).setTitle('🔴 Dare').setDescription(pick(DARES));
    return interaction.reply({ embeds: [embed] });
  },
};
