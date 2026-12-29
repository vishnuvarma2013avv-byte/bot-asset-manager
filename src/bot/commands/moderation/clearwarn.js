const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { ok, err } = require('../../../utils/embed');

module.exports = {
  category: 'Moderation',
  permissions: [PermissionFlagsBits.ModerateMembers],
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('clearwarn')
    .setDescription('Clear all warnings for a member')
    .addUserOption((o) => o.setName('user').setDescription('Who to clear').setRequired(true)),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user');
    const user = client.db.getUser(target.id);
    const had = (user.warnings[interaction.guildId] || []).length;
    if (had) {
      user.warnings[interaction.guildId] = [];
      await client.db.save();
    }
    return ok(interaction, 'Warnings cleared', `Removed **${had}** warning(s) for **${target.tag}**.`);
  },
};
