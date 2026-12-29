const db = require('../utils/db');
const logger = require('../utils/logger');

// recent messages per user: userId -> [timestamps]
const recent = new Map();
const SPAM_WINDOW = 5000;
const SPAM_COUNT = 5;

const INVITE_RE = /(discord\.(gg|io|me|li|com)|discordapp\.com)\/(invite\/)?[a-z0-9-]+/i;
const LINK_RE = /https?:\/\/[^\s]+/i;

function isWhitelisted(settings, message) {
  return (settings.automod.whitelist || []).some((w) => {
    if (w.type === 'channel' && w.id === message.channelId) return true;
    if (w.type === 'role' && message.member?.roles?.cache?.has(w.id)) return true;
    return false;
  });
}

async function logInfraction(client, guild, message, reason) {
  const settings = db.getGuild(guild.id);
  const chId = settings.logChannel;
  if (!chId) return;
  const ch = guild.channels.cache.get(chId);
  if (!ch) return;
  const { EmbedBuilder } = require('discord.js');
  const embed = new EmbedBuilder()
    .setColor(0xed4245)
    .setTitle('🛡️ Automod action')
    .setDescription(`**${message.author.tag}** in ${message.channel}\n${reason}`)
    .setTimestamp();
  try {
    await ch.send({ embeds: [embed] });
  } catch {
    /* missing perms */
  }
}

async function applyPunishment(client, message, reason, settings) {
  const { delete: doDelete, warn: doWarn, timeout: timeoutMin } = settings.automod.punish;
  if (doDelete) {
    try {
      await message.delete();
    } catch {
      /* already gone / no perms */
    }
  }
  const user = db.getUser(message.author.id);
  const warns = user.warnings[message.guildId] || [];
  if (doWarn) {
    warns.push({ by: client.user.id, reason, at: Date.now() });
    user.warnings[message.guildId] = warns;
    db.save();
    try {
      await message.author.send(`⚠️ You were warned in **${message.guild.name}**\nReason: ${reason}`).catch(() => {});
    } catch {
      /* DMs closed */
    }
  }
  const warnCount = warns.length;
  const escalate = timeoutMin > 0 ? timeoutMin : warnCount >= 3 ? 10 : 0;
  if (escalate && message.member?.manageable) {
    try {
      await message.member.timeout(escalate * 60 * 1000, `Automod: ${reason}`);
    } catch {
      /* hierarchy */
    }
  }
  await logInfraction(client, message.guild, message, `${reason} (warn ${warnCount})`);
  logger.info(`Automod: ${message.author.tag} -> ${reason}`);
}

async function check(client, message) {
  if (!message.guild || message.author.bot) return;
  const settings = db.getGuild(message.guild.id);
  if (!settings.automod.enabled) return;
  if (isWhitelisted(settings, message)) return;
  const member = message.member;
  if (member && (member.permissions.has('ManageGuild') || member.permissions.has('Administrator'))) return;
  const content = message.content || '';
  if (!content.trim()) return;

  // ---- spam (repeat rate) ----
  if (settings.automod.antiSpam) {
    const now = Date.now();
    const arr = (recent.get(message.author.id) || []).filter((t) => now - t < SPAM_WINDOW);
    arr.push(now);
    recent.set(message.author.id, arr);
    if (arr.length >= SPAM_COUNT) {
      recent.delete(message.author.id);
      return applyPunishment(client, message, `Spam detected (${SPAM_COUNT} messages in ${SPAM_WINDOW / 1000}s)`, settings);
    }
  }

  // ---- bad words ----
  const lower = content.toLowerCase();
  const bad = (settings.automod.badWords || []).find((w) => w && new RegExp(`\\b${escapeReg(w)}\\b`, 'i').test(lower));
  if (bad) {
    return applyPunishment(client, message, `Bad word filtered: "${bad}"`, settings);
  }

  // ---- invites ----
  if (settings.automod.antiInvite && INVITE_RE.test(content)) {
    return applyPunishment(client, message, 'Discord invite link', settings);
  }

  // ---- links ----
  if (settings.automod.antiLink && LINK_RE.test(content) && !INVITE_RE.test(content)) {
    return applyPunishment(client, message, 'External link', settings);
  }

  // ---- caps ----
  if (settings.automod.antiCaps) {
    const letters = content.replace(/[^a-zA-Z]/g, '');
    const caps = content.replace(/[^A-Z]/g, '');
    if (letters.length > 40 && caps.length / letters.length > 0.7) {
      return applyPunishment(client, message, `Excessive caps (${Math.round((caps.length / letters.length) * 100)}%)`, settings);
    }
  }

  // ---- mention spam ----
  if (settings.automod.antiMentions) {
    const mentions = message.mentions.users.size + message.mentions.roles.size;
    if (mentions >= 5) {
      return applyPunishment(client, message, `Mention spam (${mentions} mentions)`, settings);
    }
  }
}

function escapeReg(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { check };
