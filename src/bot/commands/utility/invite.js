const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { PermissionFlagsBits } = require('discord.js');

module.exports = {
  category: 'Utility',
  permissions: [PermissionFlagsBits.CreateInstantInvite],
  botPermissions: [PermissionFlagsBits.CreateInstantInvite],
  cooldown: 5,
  data: new SlashCommandBuilder().setName('invite').setDescription('Create an invite link for this channel'),
  async execute({ client, interaction }) {
    try {
      const inv = await interaction.channel.createInvite({ maxAge: 0, maxUses: 0, unique: true, reason: `invite by ${interaction.user.tag}` });
      const embed = new EmbedBuilder().setColor(client.config.colors.success).setTitle('🔗 Invite link').setDescription(`[Join ${interaction.guild.name}](https://discord.gg/${inv.code})`);
      return interaction.reply({ embeds: [embed] });
    } catch (e) {
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.error).setDescription(`Could not create invite: ${e.message}`)] });
    }
  },
};
