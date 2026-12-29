const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Owner',
  ownerOnly: true,
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('dm')
    .setDescription('DM a user as the bot (owner only)')
    .addUserOption((o) => o.setName('user').setDescription('Who to DM').setRequired(true))
    .addStringOption((o) => o.setName('text').setDescription('Message').setRequired(true)),
  async execute({ client, interaction }) {
    const user = interaction.options.getUser('user');
    const text = interaction.options.getString('text');
    try {
      await user.send(text);
    } catch (e) {
      return err(interaction, `Could not DM ${user.tag}: ${e.message}`);
    }
    const embed = new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ DM sent to **${user.tag}**.`);
    return interaction.reply({ embeds: [embed] });
  },
};
