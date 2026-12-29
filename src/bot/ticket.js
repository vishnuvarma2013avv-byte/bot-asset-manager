const fs = require('fs');
const path = require('path');
const { EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');

async function openTicket(client, interaction) {
  const settings = client.db.getGuild(interaction.guildId);
  const existing = client.db.data.tickets.find((t) => t.guildId === interaction.guildId && t.userId === interaction.user.id && !t.closed);
  if (existing) {
    return interaction.reply({
      content: `You already have an open ticket: <#${existing.channelId}>`,
      ephemeral: true,
    });
  }
  const guild = interaction.guild;
  let category = guild.channels.cache.get(settings.ticket.category);
  if (settings.ticket.category && !category) {
    try {
      category = await guild.channels.fetch(settings.ticket.category);
    } catch {
      category = null;
    }
  }
  const overwrites = [
    { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
  ];
  if (settings.ticket.supportRole) overwrites.push({ id: settings.ticket.supportRole, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] });
  for (const modRole of guild.members.me.roles.cache.values()) {
    if (modRole.permissions.has(PermissionFlagsBits.ManageChannels)) {
      overwrites.push({ id: modRole.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] });
    }
  }
  let channel;
  try {
    channel = await guild.channels.create({
      name: `ticket-${interaction.user.username}`.slice(0, 30),
      type: ChannelType.GuildText,
      parent: category?.id || null,
      permissionOverwrites: overwrites,
      topic: `Ticket opened by ${interaction.user.tag}`,
    });
  } catch (e) {
    return interaction.reply({ content: `Couldn't create the ticket channel: ${e.message}`, ephemeral: true });
  }

  client.db.data.tickets.push({
    id: channel.id,
    guildId: guild.id,
    channelId: channel.id,
    userId: interaction.user.id,
    openedAt: Date.now(),
    closed: false,
  });
  await client.db.save();

  const embed = new EmbedBuilder()
    .setColor(client.config.colors.primary)
    .setTitle('🎫 Ticket opened')
    .setDescription(`Hi ${interaction.user}, support will be with you soon.\nUse \`/ticket close\` to close this ticket.`)
    .setTimestamp();
  await channel.send({ embeds: [embed] });
  return interaction.reply({ content: `🎫 Ticket created: <#${channel.id}>`, ephemeral: true });
}

async function closeTicket(client, interaction) {
  const ticket = client.db.data.tickets.find((t) => t.channelId === interaction.channelId && !t.closed);
  if (!ticket) {
    return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.error).setDescription('This channel is not an open ticket.')] });
  }
  if (ticket.userId !== interaction.user.id && !interaction.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
    return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.error).setDescription('Only the ticket owner or staff can close it.')] });
  }
  ticket.closed = true;
  await client.db.save();

  // transcript
  try {
    const messages = await interaction.channel.messages.fetch({ limit: 100 });
    const lines = [...messages.values()].reverse().map((m) => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${m.content}`);
    const dir = path.join(process.cwd(), 'data', 'transcripts');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${interaction.channelId}.txt`), lines.join('\n'));
  } catch {
    /* channel unreadable */
  }

  await interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setTitle('🔒 Ticket closing in 5 seconds')] });
  setTimeout(() => {
    interaction.channel.delete('Ticket closed').catch(() => {});
    const settings = client.db.getGuild(interaction.guildId);
    if (settings.ticket.logChannel) {
      const log = interaction.guild.channels.cache.get(settings.ticket.logChannel);
      if (log) log.send({ embeds: [new EmbedBuilder().setColor(client.config.colors.dark).setTitle('Ticket closed').setDescription(`<#${interaction.channelId}> by ${interaction.user.tag}`)] }).catch(() => {});
    }
  }, 5000);
}

module.exports = { openTicket, closeTicket };
