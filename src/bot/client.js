const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const config = require('../config');
const logger = require('../utils/logger');
const db = require('../utils/db');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel],
});

client.config = config;
client.logger = logger;
client.db = db;
client.commands = new Collection();
client.ai = require('./ai');
client.music = require('./music/manager');
client.automod = require('./automod');

client.isOwner = (userId) => config.ownerIds.includes(userId);

module.exports = client;
