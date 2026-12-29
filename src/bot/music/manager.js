const {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus,
  StreamType,
  VoiceConnectionStatus,
} = require('@discordjs/voice');
const { EmbedBuilder } = require('discord.js');
const config = require('../../config');

let playdl = null;
try {
  playdl = require('play-dl');
} catch (e) {
  console.warn('play-dl unavailable, music commands disabled:', e.message);
}

const queues = new Map(); // guildId -> queue

function getQueue(guildId) {
  return queues.get(guildId);
}

function buildQueue(client, guildId, textChannel) {
  if (!queues.has(guildId)) {
    queues.set(guildId, {
      client,
      guildId,
      textChannel,
      connection: null,
      player: createAudioPlayer(),
      tracks: [],
      current: null,
      loop: false,
      volume: 80,
      idleTimer: null,
      playing: false,
    });
    const q = queues.get(guildId);
    q.player.on(AudioPlayerStatus.Idle, () => onIdle(q));
    q.player.on('error', (err) => {
      const channel = q.textChannel;
      q.playing = false;
      if (channel) channel.send({ embeds: [new EmbedBuilder().setColor(config.colors.error).setDescription(`⚠️ Playback error: ${String(err.message || err).slice(0, 150)}. Skipping.`)] }).catch(() => {});
      onIdle(q);
    });
  } else if (textChannel) {
    queues.get(guildId).textChannel = textChannel;
  }
  return queues.get(guildId);
}

async function resolveTrack(query) {
  if (!playdl) throw new Error('Music engine (play-dl) is not installed.');
  let info;
  const isUrl = /^https?:\/\//i.test(query);
  if (isUrl && playdl.yt_validate && playdl.yt_validate(query) === 'video') {
    info = (await playdl.video_info(query)).video_details;
  } else {
    const results = await playdl.search(query, { limit: 1 });
    if (!results || !results.length) throw new Error(`No results for "${query}".`);
    info = results[0];
  }
  return {
    title: info.title || 'Unknown track',
    url: info.url || info.page_url,
    thumbnail: info.thumbnail?.url || info.thumbnails?.[0]?.url || null,
    duration: info.durationInSec ? `${Math.floor(info.durationInSec / 60)}:${String(info.durationInSec % 60).padStart(2, '0')}` : '-live',
    author: info.channel?.name || info.uploader || 'Unknown',
  };
}

async function connect(q, voiceChannel) {
  const guild = q.client.guilds.cache.get(q.guildId);
  if (!guild) throw new Error('Guild not found.');
  const connection = joinVoiceChannel({
    channelId: voiceChannel.id,
    guildId: q.guildId,
    adapterCreator: guild.voiceAdapterCreator,
    selfDeaf: true,
    selfMute: false,
  });
  q.connection = connection;
  connection.subscribe(q.player);
  connection.on(VoiceConnectionStatus.Destroyed, () => destroy(q));
  connection.receiver && (connection.receiver.voiceConnection = connection);
  return connection;
}

function destroy(q) {
  try {
    q.player.stop(true);
  } catch {}
  try {
    q.connection?.destroy();
  } catch {}
  if (q.idleTimer) clearTimeout(q.idleTimer);
  queues.delete(q.guildId);
}

function onIdle(q) {
  if (q.idleTimer) clearTimeout(q.idleTimer);
  if (q.loop && q.current) {
    q.tracks.unshift(q.current);
  }
  const next = q.tracks.shift();
  if (!next) {
    q.current = null;
    q.playing = false;
    q.idleTimer = setTimeout(() => {
      const qc = getQueue(q.guildId);
      if (qc && !qc.playing) {
        const ch = qc.textChannel;
        if (ch) ch.send({ embeds: [new EmbedBuilder().setColor(config.colors.warn).setDescription('⏹️ Queue finished — leaving voice channel.')] }).catch(() => {});
        destroy(qc);
      }
    }, 60000);
    return;
  }
  playTrack(q, next);
}

async function playTrack(q, track) {
  try {
    const { stream, type } = await playdl.stream(track.url);
    const inputType = /webm/.test(type) ? StreamType.WebmOpus : StreamType.Arbitrary;
    const resource = createAudioResource(stream, { inputType, inlineVolume: true });
    resource.volume?.setVolume(q.volume / 100);
    q.current = track;
    q.playing = true;
    q.player.play(resource);
    return true;
  } catch (e) {
    const ch = q.textChannel;
    if (ch) ch.send({ embeds: [new EmbedBuilder().setColor(config.colors.error).setDescription(`⚠️ Couldn't play **${track.title}**: ${String(e.message || e).slice(0, 120)}`).setTitle('')] }).catch(() => {});
    return false;
  }
}

async function play(client, interaction, query, { silent = false } = {}) {
  const voice = interaction.member?.voice?.channel;
  if (!voice) throw new Error('Join a voice channel first 🎧');
  const q = buildQueue(client, interaction.guildId, interaction.channel);
  const added = [];
  const queries = String(query).split(',').map((s) => s.trim()).filter(Boolean).slice(0, 10);
  for (const qq of queries) {
    try {
      const track = await resolveTrack(qq);
      q.tracks.push(track);
      added.push(track);
    } catch (e) {
      throw new Error(e.message);
    }
  }
  if (!q.connection) {
    try {
      await connect(q, voice);
    } catch (e) {
      destroy(q);
      throw new Error('Could not join the voice channel: ' + e.message);
    }
  }
  if (!q.playing) {
    const next = q.tracks.shift();
    await playTrack(q, next);
  }
  if (silent) return q;
  const embed = new EmbedBuilder()
    .setColor(config.colors.primary)
    .setTitle('🎵 Added to queue')
    .setDescription(added.map((t, i) => `**${i + 1}.** [${t.title}](${t.url}) • ${t.duration}`).join('\n'))
    .setFooter({ text: `Queued by ${interaction.user.tag}` });
  if (added[0]?.thumbnail) embed.setThumbnail(added[0].thumbnail);
  await interaction.reply({ embeds: [embed] });
  return q;
}

function skip(client, interaction) {
  const q = getQueue(interaction.guildId);
  if (!q || !q.playing) throw new Error('Nothing is playing.');
  q.player.stop(true);
  return interaction.reply({ embeds: [new EmbedBuilder().setColor(config.colors.success).setTitle('⏭️ Skipped').setDescription(q.current ? `Was: ${q.current.title}` : '')] });
}

function stop(client, interaction) {
  const q = getQueue(interaction.guildId);
  if (!q) throw new Error('No active player in this server.');
  destroy(q);
  return interaction.reply({ embeds: [new EmbedBuilder().setColor(config.colors.success).setTitle('⏹️ Stopped and disconnected')] });
}

function pause(client, interaction) {
  const q = getQueue(interaction.guildId);
  if (!q?.playing) throw new Error('Nothing is playing.');
  q.player.pause();
  return interaction.reply({ embeds: [new EmbedBuilder().setColor(config.colors.warn).setTitle('⏸️ Paused')] });
}

function resume(client, interaction) {
  const q = getQueue(interaction.guildId);
  if (!q?.playing) throw new Error('Nothing is playing.');
  q.player.unpause();
  return interaction.reply({ embeds: [new EmbedBuilder().setColor(config.colors.success).setTitle('▶️ Resumed')] });
}

function nowPlaying(client, interaction) {
  const q = getQueue(interaction.guildId);
  if (!q?.current) throw new Error('Nothing is playing right now.');
  const t = q.current;
  const embed = new EmbedBuilder()
    .setColor(config.colors.primary)
    .setTitle('🎶 Now playing')
    .setDescription([`[${t.title}](${t.url})`, `👤 ${t.author} • ⏱️ ${t.duration}`, `🔊 Volume ${q.volume}%${q.loop ? ' • 🔁 loop' : ''}`].join('\n'));
  if (t.thumbnail) embed.setThumbnail(t.thumbnail);
  return interaction.reply({ embeds: [embed] });
}

function queueList(client, interaction) {
  const q = getQueue(interaction.guildId);
  if (!q || (!q.current && !q.tracks.length)) throw new Error('The queue is empty.');
  const lines = [];
  if (q.current) lines.push(`▶️ **Now:** ${q.current.title} (${q.current.duration})`);
  q.tracks.slice(0, 15).forEach((t, i) => lines.push(`**${i + 1}.** ${t.title} • ${t.duration}`));
  if (q.tracks.length > 15) lines.push(`…and ${q.tracks.length - 15} more`);
  return interaction.reply({ embeds: [new EmbedBuilder().setColor(config.colors.primary).setTitle('📜 Queue').setDescription(lines.join('\n') || 'Empty')] });
}

function setVolume(client, interaction, vol) {
  const q = getQueue(interaction.guildId);
  if (!q) throw new Error('No active player.');
  q.volume = Math.max(1, Math.min(100, vol));
  return interaction.reply({ embeds: [new EmbedBuilder().setColor(config.colors.success).setTitle(`🔊 Volume set to ${q.volume}%`)] });
}

function toggleLoop(client, interaction) {
  const q = getQueue(interaction.guildId);
  if (!q) throw new Error('No active player.');
  q.loop = !q.loop;
  return interaction.reply({ embeds: [new EmbedBuilder().setColor(config.colors.success).setTitle(q.loop ? '🔁 Loop enabled' : '🔁 Loop disabled')] });
}

function shuffle(client, interaction) {
  const q = getQueue(interaction.guildId);
  if (!q || q.tracks.length < 2) throw new Error('Need at least 2 tracks to shuffle.');
  for (let i = q.tracks.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [q.tracks[i], q.tracks[j]] = [q.tracks[j], q.tracks[i]];
  }
  return interaction.reply({ embeds: [new EmbedBuilder().setColor(config.colors.success).setTitle('🔀 Queue shuffled')] });
}

function status(guildId) {
  const q = getQueue(guildId);
  return q ? { playing: q.playing, tracks: q.tracks.length, volume: q.volume, loop: q.loop, current: q.current?.title || null } : null;
}

module.exports = { play, skip, stop, pause, resume, nowPlaying, queueList, setVolume, toggleLoop, shuffle, status, getQueue, destroy };
