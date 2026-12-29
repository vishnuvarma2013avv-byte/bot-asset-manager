const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { loadCommands } = require('../../commandHandler');

module.exports = {
  category: 'Owner',
  ownerOnly: true,
  cooldown: 10,
  data: new SlashCommandBuilder().setName('reload').setDescription('Reload all commands (owner only)'),
  async execute({ client, interaction }) {
    const count = loadCommands();
    const embed = new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Reloaded **${count}** commands.`);
    return interaction.reply({ embeds: [embed] });
  },
};
