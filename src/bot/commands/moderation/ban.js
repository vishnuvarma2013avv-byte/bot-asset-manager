const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ok, err } = require('../../../utils/embed');

module.exports = {
  category: 'Moderation',
  permissions: [PermissionFlagsBits.BanMembers],
  botPermissions: [PermissionFlagsBits.BanMembers],
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a member from the server')
    .addUserOption((o) => o.setName('user').setDescription('Who to ban').setRequired(true))
    .addStringOption((o) => o.setName('reason').setDescription('Reason')),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const member = interaction.guild.members.cache.get(target.id);
    if (!member) return err(interaction, 'That user is not in this server.');
    if (member.roles.highest.position >= interaction.member.roles.highest.position)
      return err(interaction, "You can't ban someone with an equal or higher role.");
    if (!member.bannable) return err(interaction, "I can't ban that user (role hierarchy).");
    try {
      await member.ban({ reason });
    } catch (e) {
      return err(interaction, e.message);
    }
    return ok(interaction, 'User banned', `**${target.tag}** was banned.\nReason: ${reason}`);
  },
};
