const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { ok, err } = require('../../../utils/embed');

module.exports = {
  category: 'Moderation',
  permissions: [PermissionFlagsBits.ManageMessages],
  botPermissions: [PermissionFlagsBits.ManageMessages],
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Delete messages in this channel (max 100)')
    .addIntegerOption((o) => o.setName('amount').setDescription('How many (1-100)').setRequired(true).setMinValue(1).setMaxValue(100))
    .addUserOption((o) => o.setName('user').setDescription('Only delete messages from this user')),
  async execute({ client, interaction }) {
    const amount = interaction.options.getInteger('amount');
    const user = interaction.options.getUser('user');
    await interaction.deferReply({ ephemeral: true });
    try {
      const messages = await interaction.channel.messages.fetch({ limit: amount });
      const filtered = user ? messages.filter((m) => m.author.id === user.id) : messages;
      const deleted = await interaction.channel.bulkDelete(filtered, true);
      return interaction.editReply({ embeds: [require('../../../utils/embed').embeds(0x57f287, `✅ Deleted ${deleted.size} message(s)`)] });
    } catch (e) {
      return err(interaction, e.message);
    }
  },
};
