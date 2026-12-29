const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Config',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('setmodrole')
    .setDescription('Role that bypasses automod (no role = disabled)')
    .addRoleOption((o) => o.setName('role').setDescription('Moderator role')),
  async execute({ client, interaction }) {
    const settings = client.db.getGuild(interaction.guildId);
    const role = interaction.options.getRole('role');
    settings.modRole = role ? role.id : null;
    await client.db.save();
    const embed = role
      ? new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Mod role set to ${role}. Members with it bypass automod.`)
      : new EmbedBuilder().setColor(client.config.colors.warn).setDescription('✅ Mod role disabled.');
    return interaction.reply({ embeds: [embed] });
  },
};
