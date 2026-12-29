const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');
const client = require('./client');
const logger = require('../utils/logger');
const { err, checkCooldown } = require('../utils/embed');

const COMMANDS_DIR = path.join(__dirname, 'commands');

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else if (entry.name.endsWith('.js')) out.push(p);
  }
  return out;
}

function loadCommands() {
  let count = 0;
  for (const file of walk(COMMANDS_DIR)) {
    delete require.cache[require.resolve(file)];
    const cmd = require(file);
    if (!cmd.data || !cmd.execute) {
      logger.warn(`Skipping invalid command file: ${file}`);
      continue;
    }
    client.commands.set(cmd.data.name, cmd);
    count++;
  }
  logger.info(`Loaded ${count} commands.`);
  return count;
}

async function deployCommands() {
  const rest = new REST({ version: '10' }).setToken(client.config.token);
  const body = client.commands.map((c) => c.data.toJSON());
  try {
    if (client.config.devGuildId) {
      await rest.put(Routes.applicationGuildCommands(client.user.id, client.config.devGuildId), { body });
      logger.ready(`Registered ${body.length} commands on dev guild ${client.config.devGuildId} (instant).`);
    }
    // always also register globally so other servers work
    await rest.put(Routes.applicationCommands(client.user.id), { body });
    logger.ready(`Registered ${body.length} global commands (may take up to 1h to propagate).`);
  } catch (e) {
    logger.error('Failed to deploy commands:', e.message);
  }
}

async function handleInteraction(interaction) {
  if (interaction.isChatInputCommand()) {
    const cmd = client.commands.get(interaction.commandName);
    if (!cmd) {
      return err(interaction, 'Unknown command.');
    }
    const user = interaction.user;
    if (cmd.ownerOnly && !client.isOwner(user.id)) {
      return err(interaction, 'This command is owner-only.');
    }
    if (cmd.permissions?.length) {
      const missing = interaction.member?.permissions?.missing(cmd.permissions) || [];
      if (missing.length) {
        return err(interaction, `You need: ${missing.map((m) => `\`${m}\``).join(', ')}`);
      }
    }
    if (cmd.botPermissions?.length) {
      const me = interaction.guild?.members?.me;
      const missing = me?.permissions?.missing(cmd.botPermissions) || [];
      if (missing.length) {
        return err(interaction, `I need: ${missing.map((m) => `\`${m}\``).join(', ')}`);
      }
    }
    const cd = cmd.cooldown || 0;
    if (cd > 0 && !client.isOwner(user.id)) {
      const left = checkCooldown(user.id, cmd.data.name, cd);
      if (left > 0) return err(interaction, `⏳ Cooldown: wait **${left}s**.`);
    }
    logger.cmd(`${user.tag} → /${interaction.commandName}${interaction.options?.getSubcommand?.(false) ? ' ' + interaction.options.getSubcommand() : ''} [${interaction.guild?.name || 'DM'}]`);
    try {
      await cmd.execute({ client, interaction });
    } catch (e) {
      logger.error(`Command /${cmd.data.name} failed:`, e);
      await err(interaction, e?.message || 'Something went wrong.');
    }
    return;
  }

  // ---- buttons ----
  if (interaction.isButton()) {
    try {
      const id = interaction.customId;
      if (id === 'giveaway_join') return giveawayJoin(interaction);
      if (id === 'ticket_open') return ticketOpen(interaction);
      if (id.startsWith('shop_buy')) return shopBuy(interaction, id.split(':')[1]);
    } catch (e) {
      logger.error('Button handler failed:', e);
    }
  }
}

// ---------- button handlers ----------
async function giveawayJoin(interaction) {
  const db = client.db;
  const g = db.data.giveaways.find((x) => x.messageId === interaction.message.id);
  if (!g || g.ended) return interaction.reply({ content: 'This giveaway already ended.', ephemeral: true });
  if (g.entrants?.includes(interaction.user.id)) {
    return interaction.reply({ content: 'You already entered this giveaway.', ephemeral: true });
  }
  g.entrants = g.entrants || [];
  g.entrants.push(interaction.user.id);
  await db.save();
  logger.cmd(`${interaction.user.tag} entered giveaway ${g.id}`);
  return interaction.reply({ content: `🎉 You're in! Good luck. (${g.entrants.length} entries)`, ephemeral: true });
}

async function ticketOpen(interaction) {
  const { openTicket } = require('../bot/ticket');
  return openTicket(client, interaction);
}

async function shopBuy(interaction, itemId) {
  const { buyItem } = require('../bot/shop');
  return buyItem(client, interaction, itemId);
}

module.exports = { loadCommands, deployCommands, handleInteraction };
