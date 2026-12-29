const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const client = require('./client');
const logger = require('../utils/logger');
const { parseDuration, truncate } = require('../utils/embed');

const timers = new Map();

function init() {
  // reschedule un-ended giveaways after a restart
  const now = Date.now();
  for (const g of client.db.getGiveaways()) {
    if (g.endsAt <= now) {
      end(g.id, true);
    } else {
      schedule(g);
    }
  }
}

function schedule(g) {
  if (timers.has(g.id)) clearTimeout(timers.get(g.id));
  const delay = Math.min(Math.max(g.endsAt - Date.now(), 1), 2147483647);
  timers.set(g.id, setTimeout(() => end(g.id), delay));
}

async function end(id, immediate = false) {
  const g = client.db.data.giveaways.find((x) => x.id === id);
  if (!g || g.ended) return;
  g.ended = true;
  if (timers.has(g.id)) {
    clearTimeout(timers.get(g.id));
    timers.delete(g.id);
  }
  await client.db.save();
  const channel = client.channels.cache.get(g.channelId);
  if (!channel) return;
  const entrants = g.entrants || [];
  const count = Math.min(g.winners, entrants.length);
  const winners = [];
  const pool = [...entrants];
  while (winners.length < count && pool.length) {
    winners.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  g.winnersPicked = winners;
  await client.db.save();
  const embed = new EmbedBuilder()
    .setColor(client.config.colors.success)
    .setTitle('🎉 Giveaway ended')
    .setDescription(`**Prize:** ${g.prize}\n**Winners:** ${winners.length ? winners.map((w) => `<@${w}>`).join(', ') : 'no entries'}`);
  try {
    const msg = await channel.messages.fetch(g.messageId);
    await msg.edit({ embeds: [embed], components: [new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('giveaway_join').setEmoji('🎉').setLabel('Ended').setStyle(ButtonStyle.Secondary).setDisabled(true))] });
  } catch { /* message gone */ }
  if (winners.length) {
    await channel.send(`🎉 Congratulations ${winners.map((w) => `<@${w}>`).join(', ')} — you won **${g.prize}**!`).catch(() => {});
  }
  logger.info(`Giveaway ${g.id} ended (${winners.length} winner(s))`);
}

async function start(interaction, { prize, duration, winners, channel }) {
  const ms = parseDuration(duration);
  if (!ms || ms < 10000) throw new Error('Invalid duration (min 10s, e.g. 10m, 1h, 1d).');
  const g = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    guildId: interaction.guildId,
    channelId: channel.id,
    hostId: interaction.user.id,
    prize: truncate(prize, 250),
    winners,
    endsAt: Date.now() + ms,
    entrants: [],
    ended: false,
    messageId: null,
  };
  const embed = new EmbedBuilder()
    .setColor(client.config.colors.primary)
    .setTitle('🎁 Giveaway')
    .setDescription(`**Prize:** ${g.prize}\n**Winners:** ${winners}\n**Ends:** <t:${Math.floor(g.endsAt / 1000)}:R>\n\nClick 🎉 to enter!`)
    .setFooter({ text: `Hosted by ${interaction.user.tag}` });
  const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('giveaway_join').setEmoji('🎉').setLabel('Enter').setStyle(ButtonStyle.Success));
  const msg = await channel.send({ embeds: [embed], components: [row] });
  g.messageId = msg.id;
  client.db.data.giveaways.push(g);
  await client.db.save();
  schedule(g);
  return g;
}

module.exports = { init, start, end, timers };
