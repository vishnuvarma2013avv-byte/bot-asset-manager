require('dotenv').config();

const num = (v, d) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : d;
};

module.exports = {
  token: process.env.DISCORD_TOKEN || '',
  ownerIds: (process.env.OWNER_IDS || '').split(',').map((s) => s.trim()).filter(Boolean),
  devGuildId: process.env.DEV_GUILD_ID || '',

  port: num(process.env.PORT, 3000),
  dashboardPassword: process.env.DASHBOARD_PASSWORD || 'admin',
  dashboardUrl: process.env.DASHBOARD_URL || '',

  ai: {
    apiKey: process.env.AI_API_KEY || '',
    baseUrl: (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, ''),
    model: process.env.AI_MODEL || 'gpt-4o-mini',
    maxContext: num(process.env.AI_MAX_CONTEXT, 8),
  },

  dbPath: process.env.DB_PATH || '',

  colors: {
    primary: 0x5865f2,
    success: 0x57f287,
    warn: 0xfee75c,
    error: 0xed4245,
    dark: 0x2b2d31,
  },

  emojis: {
    success: '✅',
    error: '❌',
    warn: '⚠️',
    music: '🎵',
    money: '🪙',
    level: '⭐',
  },
};
