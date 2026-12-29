const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

const NUM = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

module.exports = {
  category: 'Utility',
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('poll')
    .setDescription('Create a reaction poll')
    .addStringOption((o) => o.setName('question').setDescription('Poll question').setRequired(true))
    .addStringOption((o) => o.setName('options').setDescription('Comma-separated options (2–10)').setRequired(true)),
  async execute({ client, interaction }) {
    const question = interaction.options.getString('question');
    const options = interaction.options.getString('options').split(',').map((s) => s.trim()).filter(Boolean);
    if (options.length < 2 || options.length > 10) return err(interaction, 'Provide 2–10 options separated by commas.');
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary)
      .setTitle('📊 ' + question)
      .setDescription(options.map((o, i) => `${NUM[i]} ${o}`).join('\n'))
      .setFooter({ text: `Poll by ${interaction.user.tag}` });
    const msg = await interaction.reply({ embeds: [embed], fetchReply: true });
    for (let i = 0; i < options.length; i++) await msg.react(NUM[i]).catch(() => {});
  },
};
