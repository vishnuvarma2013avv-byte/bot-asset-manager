const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');
const giveaways = require('../../giveaway');

module.exports = {
  category: 'Giveaway',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('giveaway')
    .setDescription('Host a giveaway')
    .addSubcommand((s) => s.setName('start').setDescription('Start a giveaway')
      .addStringOption((o) => o.setName('prize').setDescription('What is being given away').setRequired(true))
      .addStringOption((o) => o.setName('duration').setDescription('Duration, e.g. 10m, 1h, 1d').setRequired(true))
      .addIntegerOption((o) => o.setName('winners').setDescription('Number of winners (default 1)').setMinValue(1).setMaxValue(20))
      .addChannelOption((o) => o.setName('channel').setDescription('Channel for the giveaway')))
    .addSubcommand((s) => s.setName('end').setDescription('End a giveaway early')
      .addStringOption((o) => o.setName('messageid').setDescription('Giveaway message ID (default: latest in server)')))
    .addSubcommand((s) => s.setName('reroll').setDescription('Pick new winner(s)')
      .addStringOption((o) => o.setName('messageid').setDescription('Giveaway message ID (default: latest ended in server)')))
    .addSubcommand((s) => s.setName('list').setDescription('List active giveaways in this server')),
  async execute({ client, interaction }) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'start') {
      const prize = interaction.options.getString('prize');
      const duration = interaction.options.getString('duration');
      const winners = interaction.options.getInteger('winners') || 1;
      const channel = interaction.options.getChannel('channel') || interaction.channel;
      try {
        const g = await giveaways.start(interaction, { prize, duration, winners, channel });
        const embed = new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Giveaway started in <#${channel.id}> — ends <t:${Math.floor(g.endsAt / 1000)}:R>`);
        return interaction.reply({ embeds: [embed], ephemeral: true });
      } catch (e) {
        return err(interaction, e.message);
      }
    }
    if (sub === 'end') {
      const id = interaction.options.getString('messageid');
      const g = id
        ? client.db.data.giveaways.find((x) => x.messageId === id)
        : [...client.db.data.giveaways].reverse().find((x) => x.guildId === interaction.guildId && !x.ended);
      if (!g) return err(interaction, 'Giveaway not found.');
      await giveaways.end(g.id);
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription('✅ Giveaway ended.')] });
    }
    if (sub === 'reroll') {
      const id = interaction.options.getString('messageid');
      const g = id
        ? client.db.data.giveaways.find((x) => x.messageId === id && x.ended)
        : [...client.db.data.giveaways].reverse().find((x) => x.guildId === interaction.guildId && x.ended);
      if (!g) return err(interaction, 'Ended giveaway not found.');
      g.ended = false;
      g.endsAt = Date.now() + 1000;
      await giveaways.end(g.id);
      const winners = g.winnersPicked || [];
      const embed = new EmbedBuilder().setColor(client.config.colors.success).setTitle('🎁 Giveaway rerolled').setDescription(`New winners: ${winners.length ? winners.map((w) => `<@${w}>`).join(', ') : 'none'}`);
      return interaction.reply({ embeds: [embed] });
    }
    if (sub === 'list') {
      const list = client.db.getGiveaways(interaction.guildId);
      if (!list.length) return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.warn).setDescription('No active giveaways.')] });
      const lines = list.map((g) => `• **${g.prize}** — ${g.entrants?.length || 0} entries — ends <t:${Math.floor(g.endsAt / 1000)}:R>`);
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.primary).setTitle('🎁 Active giveaways').setDescription(lines.join('\n'))] });
    }
  },
};
