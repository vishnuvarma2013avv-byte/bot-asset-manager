const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { err } = require('../../../utils/embed');
const { closeTicket } = require('../../ticket');

module.exports = {
  category: 'Tickets',
  permissions: [PermissionFlagsBits.ManageChannels],
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Ticket system')
    .addSubcommand((s) => s.setName('setup').setDescription('Create the ticket panel in this channel'))
    .addSubcommand((s) => s.setName('panel').setDescription('Re-send the ticket panel'))
    .addSubcommand((s) => s.setName('add').setDescription('Add a user to the current ticket')
      .addUserOption((o) => o.setName('user').setDescription('Who to add').setRequired(true)))
    .addSubcommand((s) => s.setName('remove').setDescription('Remove a user from the current ticket')
      .addUserOption((o) => o.setName('user').setDescription('Who to remove').setRequired(true)))
    .addSubcommand((s) => s.setName('close').setDescription('Close the current ticket')),
  async execute({ client, interaction }) {
    const sub = interaction.options.getSubcommand();
    const settings = client.db.getGuild(interaction.guildId);

    if (sub === 'setup' || sub === 'panel') {
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.primary)
        .setTitle('🎫 Support tickets')
        .setDescription('Need help? Click the button below to open a private ticket channel.\nOnly you and staff can see it.');
      const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ticket_open').setEmoji('🎫').setLabel('Open ticket').setStyle(ButtonStyle.Primary));
      const msg = await interaction.channel.send({ embeds: [embed], components: [row] });
      settings.ticket.panelChannel = interaction.channelId;
      settings.ticket.panelMessage = msg.id;
      await client.db.save();
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription('✅ Ticket panel created.')], ephemeral: true });
    }
    if (sub === 'add') {
      const ticket = client.db.data.tickets.find((t) => t.channelId === interaction.channelId && !t.closed);
      if (!ticket) return err(interaction, 'This channel is not an open ticket.');
      const user = interaction.options.getUser('user');
      try {
        await interaction.channel.permissionOverwrites.edit(user.id, { ViewChannel: true, SendMessages: true });
      } catch (e) {
        return err(interaction, e.message);
      }
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Added ${user} to the ticket.`)] });
    }
    if (sub === 'remove') {
      const ticket = client.db.data.tickets.find((t) => t.channelId === interaction.channelId && !t.closed);
      if (!ticket) return err(interaction, 'This channel is not an open ticket.');
      const user = interaction.options.getUser('user');
      try {
        await interaction.channel.permissionOverwrites.delete(user.id);
      } catch (e) {
        return err(interaction, e.message);
      }
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Removed ${user} from the ticket.`)] });
    }
    if (sub === 'close') {
      // allow anyone to trigger close if it's their ticket channel
      return closeTicket(client, interaction);
    }
  },
};
