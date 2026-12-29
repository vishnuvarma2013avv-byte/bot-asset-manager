const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Utility',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('roleinfo')
    .setDescription('Role information')
    .addRoleOption((o) => o.setName('role').setDescription('Which role').setRequired(true)),
  async execute({ client, interaction }) {
    const role = interaction.options.getRole('role');
    const embed = new EmbedBuilder()
      .setColor(role.color || client.config.colors.primary)
      .setTitle(`🎭 ${role.name}`)
      .addFields(
        { name: 'ID', value: role.id, inline: true },
        { name: 'Color', value: `#${role.color.toString(16).padStart(6, '0')}`, inline: true },
        { name: 'Position', value: `${role.position}`, inline: true },
        { name: 'Members', value: `${role.members.size}`, inline: true },
        { name: 'Mentionable', value: role.mentionable ? 'Yes' : 'No', inline: true },
        { name: 'Hoisted', value: role.hoist ? 'Yes' : 'No', inline: true },
      )
      .setFooter({ text: `Created <t:${Math.floor(role.createdTimestamp / 1000)}:R>` });
    return interaction.reply({ embeds: [embed] });
  },
};
