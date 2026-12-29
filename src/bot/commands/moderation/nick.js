const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ok, err } = require('../../../utils/embed');

module.exports = {
  category: 'Moderation',
  permissions: [PermissionFlagsBits.ManageNicknames],
  botPermissions: [PermissionFlagsBits.ManageNicknames],
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('nick')
    .setDescription('Change a member nickname')
    .addUserOption((o) => o.setName('user').setDescription('Who to rename').setRequired(true))
    .addStringOption((o) => o.setName('nickname').setDescription('New nickname (empty to reset)').setRequired(true)),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user');
    const nickname = interaction.options.getString('nickname') || '';
    const member = interaction.guild.members.cache.get(target.id);
    if (!member) return err(interaction, 'That user is not in this server.');
    if (member.roles.highest.position >= interaction.member.roles.highest.position)
      return err(interaction, "You can't rename someone with an equal or higher role.");
    try {
      await member.setNickname(nickname.trim() || null, `nick by ${interaction.user.tag}`);
    } catch (e) {
      return err(interaction, e.message);
    }
    return ok(interaction, 'Nickname updated', nickname.trim() ? `**${target.tag}** is now **${nickname.trim()}**.` : `Reset **${target.tag}**'s nickname.`);
  },
};
