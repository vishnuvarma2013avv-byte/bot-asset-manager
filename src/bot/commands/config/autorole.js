const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Config',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('autorole')
    .setDescription('Role given to new members (no role = disabled)')
    .addRoleOption((o) => o.setName('role').setDescription('Role to assign on join')),
  async execute({ client, interaction }) {
    const settings = client.db.getGuild(interaction.guildId);
    const role = interaction.options.getRole('role');
    settings.autorole = role ? role.id : null;
    await client.db.save();
    const embed = role
      ? new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Autorole set to ${role}.`)
      : new EmbedBuilder().setColor(client.config.colors.warn).setDescription('✅ Autorole disabled.');
    return interaction.reply({ embeds: [embed] });
  },
};
