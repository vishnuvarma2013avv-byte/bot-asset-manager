const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../config');

// ---- basic replies ----
function embeds(color, title, description = '') {
  return new EmbedBuilder().setColor(color ?? config.colors.primary).setTitle(title).setDescription(description).setTimestamp();
}

function ok(interaction, title, description = '') {
  return interaction.reply({ embeds: [embeds(config.colors.success, `✅ ${title}`, description)], ephemeral: false });
}

function okE(interaction, title, description = '') {
  return interaction.reply({ embeds: [embeds(config.colors.success, `✅ ${title}`, description)], ephemeral: true });
}

async function err(interaction, message, ephemeral = true) {
  try {
    if (interaction.deferred || interaction.replied) {
      return interaction.editReply({ embeds: [embeds(config.colors.error, '❌ Error', message)], ephemeral: true });
    }
    return interaction.reply({ embeds: [embeds(config.colors.error, '❌ Error', message)], ephemeral });
  } catch {
    return null;
  }
}

// ---- formatting ----
function bar(cur, max, size = 12) {
  const filled = Math.round((cur / Math.max(max, 1)) * size);
  return '▰'.repeat(Math.min(filled, size)) + '▱'.repeat(Math.max(size - filled, 0));
}

function fmtDuration(ms) {
  if (ms < 0) ms = 0;
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const parts = [];
  if (d) parts.push(`${d}d`);
  if (h) parts.push(`${h}h`);
  if (m) parts.push(`${m}m`);
  if (sec || !parts.length) parts.push(`${sec}s`);
  return parts.join(' ');
}

function parseDuration(str) {
  // e.g. 90s, 10m, 2h, 1d, 1w  (also "1h30m")
  const re = /(\d+)\s*(s|m|h|d|w)/gi;
  let total = 0;
  let match;
  while ((match = re.exec(str)) !== null) {
    const n = parseInt(match[1], 10);
    const unit = match[2].toLowerCase();
    total += n * { s: 1000, m: 60000, h: 3600000, d: 86400000, w: 604800000 }[unit];
  }
  return total || null;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function truncate(str, n = 1024) {
  str = String(str ?? '');
  return str.length > n ? str.slice(0, n - 1) + '…' : str;
}

// ---- paginator (button pages) ----
async function paginate(interaction, pages, ephemeral = false, timeout = 120000) {
  let i = 0;
  const makeRow = () =>
    new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('prev').setEmoji('◀️').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('next').setEmoji('▶️').setStyle(ButtonStyle.Secondary),
    );
  const msg = interaction.replied || interaction.deferred
    ? await interaction.editReply({ embeds: [pages[0]], components: [makeRow()] })
    : await interaction.reply({ embeds: [pages[0]], components: [makeRow()], fetchReply: true, ephemeral });
  const collector = msg.createMessageComponentCollector({ time: timeout });
  collector.on('collect', async (btn) => {
    if (btn.user.id !== interaction.user.id) {
      return btn.reply({ content: 'Only the command user can paginate.', ephemeral: true });
    }
    if (btn.customId === 'prev') i = (i - 1 + pages.length) % pages.length;
    if (btn.customId === 'next') i = (i + 1) % pages.length;
    await btn.update({ embeds: [pages[i]], components: [makeRow()] });
  });
  collector.on('end', () => {
    try {
      msg.edit({ components: [] });
    } catch {
      /* message gone */
    }
  });
  return msg;
}

// ---- command cooldowns (per user, per command) ----
const cooldowns = new Map();
function checkCooldown(userId, commandName, seconds) {
  const key = `${userId}:${commandName}`;
  const now = Date.now();
  const until = cooldowns.get(key) || 0;
  if (now < until) return Math.ceil((until - now) / 1000);
  cooldowns.set(key, now + seconds * 1000);
  return 0;
}

module.exports = { embeds, ok, okE, err, bar, fmtDuration, parseDuration, pick, chunk, truncate, paginate, checkCooldown };
