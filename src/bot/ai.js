const config = require('../config');
const db = require('../utils/db');
const logger = require('../utils/logger');
const { pick } = require('../utils/embed');

// ---------- history ----------
const keyFor = (guildId, channelId, userId) => `${guildId}:${channelId}:${userId}`;

function getHistory(guildId, channelId, userId) {
  const u = db.getUser(userId);
  const key = keyFor(guildId, channelId, userId);
  if (!u.aiHistory[key]) u.aiHistory[key] = [];
  return u.aiHistory[key];
}

function pushHistory(guildId, channelId, userId, msgs) {
  const u = db.getUser(userId);
  const key = keyFor(guildId, channelId, userId);
  u.aiHistory[key] = msgs.slice(-config.ai.maxContext * 2);
  return db.save();
}

function clearHistory(guildId, channelId, userId) {
  const u = db.getUser(userId);
  delete u.aiHistory[keyFor(guildId, channelId, userId)];
  return db.save();
}

// ---------- model ----------
function getModel() {
  return config.ai.model;
}
function setModel(model) {
  config.ai.model = model;
  db.data.meta.aiModel = model;
  return db.save();
}

// ---------- offline fallback brain ----------
const JOKES = [
  "I told my computer I needed a break… now it won't stop sending me KitKat ads.",
  "Why do programmers prefer dark mode? Because light attracts bugs.",
  'I would tell you a UDP joke, but you might not get it.',
  'There are 10 kinds of people: those who understand binary and those who don’t.',
  "I'm reading a book on anti-gravity. It's impossible to put down.",
  'Why did the Discord bot go to therapy? Too many issues to resolve.',
];
const CONTRACTIONS = [["I'm", 'I am'], ["I'd", 'I would'], ["I've", 'I have'], ["I'll", 'I will']];

function offlineReply(prompt, system) {
  const p = prompt.toLowerCase();
  const name = pick(['friend', 'human', 'captain', 'legend', 'boss']);
  const rules = [
    { re: /\b(hi|hello|hey|yo|sup|hiya|howdy|good (morning|evening|afternoon))\b/, out: () => pick([`Hey ${name}! What's up? 👋`, `Hello! How can I help you today?`, `Hey there! Great to see you.`]) },
    { re: /how are you|how's it going|hows it going|hru/, out: () => pick([`Running at 100% uptime, thanks for asking! You?`, 'All systems green ✅. How about you?']) },
    { re: /who are you|what are you|your name|about yourself/, out: () => 'I’m **Nova** — an all-in-one Discord bot: AI chat, music, automod, leveling, giveaways and a web dashboard. Add an AI API key in `.env` to unlock full LLM mode.' },
    { re: /\bhelp\b|what can you do/, out: () => 'Try `/help` for every command, or `/ask <anything>` to chat with me. Music? `/play <song>`. Moderation is handled automatically.' },
    { re: /joke|funny|make me laugh/, out: () => pick(JOKES) },
    { re: /what('s| is) the time|current time|time now/, out: () => `It's **${new Date().toLocaleTimeString()}** (server time, UTC${-new Date().getTimezoneOffset() / 60}).` },
    { re: /what('s| is) the date|what day|today('s date)?/, out: () => `Today is **${new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}**.` },
    { re: /thank|thanks|thx|ty/, out: () => pick(['You’re welcome! 😊', 'Anytime!', 'Happy to help!']) },
    { re: /\b(bye|goodbye|see you|cya|good ?night|gtg)\b/, out: () => pick(['Goodbye! 👋', 'See you later!', 'Take care!']) },
    { re: /love you|marry me/, out: () => 'Aww 🥰 — I’m flattered, but I’m already committed to keeping this server alive.' },
    { re: /sad|depress|lonely|anxious|stressed/, out: () => 'I’m sorry you’re feeling that way. It’s okay to take a break — grab some water, breathe, and remember: `/joke` exists 😄. If things feel heavy, please reach out to someone you trust.' },
    { re: /bored/, out: () => pick(['Try `/trivia`, `/rps`, or `/8ball <question>`.', 'Bored? `/meme` and `/trivia` are calling your name.', 'How about a `/giveaway` or a music session with `/play`?']) },
    { re: /weather|temperature|rain/, out: () => 'I can’t pull live weather here — use `/weather <city>` and I’ll fetch it! 🌤️' },
    { re: /(music|song|play something)/, out: () => 'Use `/play <song or url>` and I’ll spin it up 🎵' },
    { re: /who made you|who created|developer/, out: () => 'Built with Node.js, discord.js and a lot of caffeine ☕ by your friendly neighborhood dev.' },
    { re: /are you (an? )?(ai|robot|bot)/, out: () => config.ai.apiKey ? 'Yes — I’m powered by an LLM right now. Ask me anything.' : 'I’m a bot with a built-in offline brain. Plug in `AI_API_KEY` and I become a real LLM 🧠' },
  ];
  for (const r of rules) if (r.re.test(p)) return r.out();
  const cleaned = prompt.trim().replace(/\s+/g, ' ');
  return pick([
    `Interesting — tell me more about "${truncate(cleaned, 120)}".`,
    `Hmm, "${truncate(cleaned, 120)}"… ${pick(['good point.', 'noted!', 'let me think about that.'])}`,
    `Got it. Regarding "${truncate(cleaned, 120)}": ${pick(['I agree.', 'That depends, honestly.', 'Fascinating take.'])}`,
    `You said: "${truncate(cleaned, 120)}". ${pick(['Want to expand on that?', 'How does that make you feel?', 'Anything else I can help with?'])}`,
  ]);
}

function truncate(s, n) {
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

// ---------- main entry ----------
async function chat({ guildId, channelId, userId, prompt, persona }) {
  const g = db.getGuild(guildId);
  const history = getHistory(guildId, channelId, userId);
  const system = persona || g.ai.persona || 'You are Nova, a helpful Discord assistant.';

  if (config.ai.apiKey) {
    try {
      const messages = [{ role: 'system', content: system }, ...history, { role: 'user', content: prompt }].slice(-(config.ai.maxContext + 1));
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 25000);
      const res = await fetch(`${config.ai.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.ai.apiKey}` },
        body: JSON.stringify({ model: config.ai.model, messages, max_tokens: 500, temperature: 0.8 }),
        signal: controller.signal,
      });
      clearTimeout(t);
      if (!res.ok) throw new Error(`AI API ${res.status}: ${(await res.text()).slice(0, 200)}`);
      const data = await res.json();
      const out = String(data.choices?.[0]?.message?.content || '').trim() || offlineReply(prompt);
      history.push({ role: 'user', content: prompt }, { role: 'assistant', content: out });
      await pushHistory(guildId, channelId, userId, history);
      return out;
    } catch (e) {
      logger.warn(`AI API error (${e.message}) — offline brain engaged.`);
    }
  }
  const out = offlineReply(prompt);
  history.push({ role: 'user', content: prompt }, { role: 'assistant', content: out });
  await pushHistory(guildId, channelId, userId, history);
  return out;
}

module.exports = { chat, clearHistory, getHistory, setModel, getModel };
