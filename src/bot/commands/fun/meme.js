const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

const FALLBACK = [
  'https://i.imgur.com/YNrYV8w.jpeg',
  'https://i.imgur.com/Jz6mE6b.jpeg',
  'https://i.imgur.com/Kl2m1sF.jpeg',
];

module.exports = {
  category: 'Fun',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('meme').setDescription('Random meme from r/memes'),
  async execute({ client, interaction }) {
    await interaction.deferReply();
    let url = null;
    try {
      const res = await fetch('https://www.reddit.com/r/memes/hot.json?limit=30', { headers: { 'User-Agent': 'nova-discord-bot/1.0' } });
      const data = await res.json();
      const posts = data.data.children.map((c) => c.data).filter((p) => p.post_hint === 'image' && !p.over_18 && p.url?.match(/\.(jpg|jpeg|png|gif)$/i));
      if (posts.length) url = posts[Math.floor(Math.random() * posts.length)].url;
    } catch { /* offline fallback */ }
    if (!url) url = FALLBACK[Math.floor(Math.random() * FALLBACK.length)];
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('😂 Fresh meme').setImage(url);
    return interaction.editReply({ embeds: [embed] });
  },
};
