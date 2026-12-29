# Nova — All-in-One Discord Bot (Node.js / npm)

AI chat, music, automod, 80+ slash commands, a **public dashboard** and a **live console** — all in a single Node.js process. No Python, no pip.

---

## 1. Prerequisites

- Node.js **18+** ([nodejs.org](https://nodejs.org))
- A Discord application: <https://discord.com/developers/applications>
  - **Bot tab** → enable **Message Content Intent** (needed for prefix commands + automod)
  - **OAuth2 → URL Generator** → scopes `bot` + `applications.commands`, permissions `Administrator` (or pick what you need)
  - Copy the invite URL and add the bot to your server

## 2. Install & run

```bash
npm install
cp .env.example .env      # then edit .env and paste your DISCORD_TOKEN
npm start
```

Dashboard: <http://localhost:3000> (public stats page)
Console:   <http://localhost:3000/console> (password from `DASHBOARD_PASSWORD`)

No token? `npm run dashboard` starts the dashboard in read-only "bot offline" mode.

## 3. Environment variables

| Variable | Purpose |
|---|---|
| `DISCORD_TOKEN` | **Required.** Discord bot token |
| `OWNER_IDS` | Comma-separated user IDs with owner commands |
| `DEV_GUILD_ID` | Server ID for instant slash-command updates while developing |
| `DASHBOARD_PASSWORD` | Password for `/console` (default `admin`) |
| `PORT` | Dashboard port (default `3000`) |
| `DASHBOARD_URL` | Public URL shown by `/dashboard` |
| `AI_API_KEY` | OpenAI-compatible key. Empty = offline fallback brain |
| `AI_BASE_URL` | e.g. `https://api.openai.com/v1` or `http://localhost:11434/v1` (Ollama) |
| `AI_MODEL` | e.g. `gpt-4o-mini`, `llama3.1` |
| `AI_MAX_CONTEXT` | Chat history messages kept per user (default 8) |
| `DB_PATH` | JSON database location (default `./data/db.json`) |

## 4. Feature map

### AI chat
- `/ask <question>` — ask anything (slash command)
- `/ai channel set|remove` — the bot auto-replies to every message in that channel
- `/ai persona <text>` — per-server personality/system prompt
- `/ai mode chat|reply` — chat = talks to everyone, reply = only mentions/DMs
- `/ai model <name>` — switch model at runtime
- `/aiclear` — wipe your conversation history
- No API key? A built-in offline brain (intents + fallback) keeps chats working.

### Music (`/play` and friends)
`/play <query|url>` · `/pause` · `/resume` · `/skip` · `/stop` · `/queue` · `/nowplaying` · `/loop` · `/volume <1-100>` · `/shuffle`
Powered by `play-dl` (YouTube) + `@discordjs/voice`. Auto-disconnects when the channel empties.

### Automod
Anti-spam (repeat messages), anti-invite, anti-link, anti-caps, mention spam, bad-word filter,
whitelist channels/roles, configurable punishments (delete → warn → timeout), mod-log channel.
Configured with `/automod ...` (toggle, status, badwords, whitelist, punish, caps, spam, links, mentions, logchannel).

### 80+ commands
**Moderation:** ban, kick, timeout, unban, purge, slowmode, lock, unlock, warn, warnings, clearwarn, nick
**Utility:** help, ping, serverinfo, userinfo, avatar, banner, roleinfo, channelinfo, membercount,
invite, poll, remind, afk, say, embed, weather (Open-Meteo, no key), qr, snipe, uptime, botinfo, report, suggest
**Fun:** 8ball, joke, meme, trivia, rps, dice, coinflip, rate, ship, howgay, reverse, mock, roast, compliment, truth, dare
**Leveling/Economy:** rank, leaderboard, balance, daily, work, beg, pay, gamble, shop, buy
**Giveaway:** `/giveaway start|end|reroll|list`
**Tickets:** `/ticket setup|panel|add|remove|close`
**Config:** setwelcome, setgoodbye, autorole, setlog, setmodrole, prefix
**Owner:** eval, reload, dm, announce, shutdown

## 5. Public dashboard

- `/` — bot stats (servers, users, commands, uptime), feature cards, live activity feed
- `/commands` — searchable list of every command
- `/console` — browser terminal + quick actions (say, broadcast, restart, logs…)

Console commands: `help · status · stats · guilds · say <#channel> <msg> · announce · broadcast ·
leave <guildId> · reload · restart · shutdown · eval <code> · logs · uptime · blacklist`

## 6. Project layout

```
src/
  index.js              entrypoint (bot + dashboard, --dashboard-only mode)
  config.js             env-driven config
  bot/
    client.js           discord.js client + intents
    commandHandler.js   slash-command loader/runner, cooldowns, perm checks
    eventHandler.js     event loader
    automod.js          anti-spam/links/caps/mentions engine
    music/manager.js    voice queue engine (play-dl + @discordjs/voice)
    commands/<category>/*.js
    events/*.js
  dashboard/
    server.js           express app (public + console + API)
    auth.js             dashboard password/session
    console.js          websocket console + command router
    views/*.ejs         dashboard pages
    public/*            css/js
  utils/
    db.js               JSON database (guild/user settings, xp, coins, giveaways…)
    logger.js           logger + in-memory ring buffer for the console
    embed.js            embed/reply/paginator/cooldown helpers
data/                   generated at runtime (gitignored)
```

## 7. Notes & troubleshooting

- **YouTube age-restricted/blocked videos** may fail with `play-dl`; that's YouTube, not the bot.
- **Music needs FFmpeg** — install FFmpeg and make sure `ffmpeg` is on your PATH (`ffmpeg -version` should work). Voice encoding uses `opusscript` (pure JS, no compiler needed).
- Global slash commands can take up to ~1h to propagate; set `DEV_GUILD_ID` to test instantly.
- AI works fully offline (rule-based brain) until you add `AI_API_KEY`.

## 8. Windows quick start

- **install.bat** — checks for Node.js, runs `npm install`, and creates `.env` from the template.
- **run.bat** — starts Nova (bot + dashboard + console). Double-click it.
- **commands.bat** — lists all slash commands by category (same as `npm run commands`).
