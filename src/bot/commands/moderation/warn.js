const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { ok, err } = require('../../../utils/embed');

module.exports = {
  category: 'Moderation',
  permissions: [PermissionFlagsBits.ModerateMembers],
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member')
    .addUserOption((o) => o.setName('user').setDescription('Who to warn').setRequired(true))
    .addStringOption((o) => o.setName('reason').setDescription('Reason').setRequired(true)),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason');
    if (target.id === interaction.user.id) return err(interaction, "You can't warn yourself.");
    if (target.bot) return err(interaction, "You can't warn bots.");
    const user = client.db.getUser(target.id);
    const warns = user.warnings[interaction.guildId] || [];
    warns.push({ by: interaction.user.id, reason, at: Date.now() });
    user.warnings[interaction.guildId] = warns;
    await client.db.save();
    try {
      await target.send(`⚠️ You were warned in **${interaction.guild.name}**\nReason: ${reason}`).catch(() => {});
    } catch { /* DMs closed */ }
    const embed = new EmbedBuilder().setColor(client.config.colors.warn).setTitle('⚠️ Warning issued').setDescription(`**${target.tag}** was warned by **${interaction.user.tag}**\nReason: ${reason}\nTotal warnings: **${warns.length}**`);
    return interaction.reply({ embeds: [embed] });
  },
};
