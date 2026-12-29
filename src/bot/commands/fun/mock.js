const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Fun',
  cooldown: 2,
  data: new SlashCommandBuilder()
    .setName('mock')
    .setDescription('MoCk SoMeThInG')
    .addStringOption((o) => o.setName('text').setDescription('Text to mock').setRequired(true)),
  async execute({ client, interaction }) {
    const text = interaction.options.getString('text');
    const mocked = text.split('').map((c, i) => (i % 2 ? c.toUpperCase() : c.toLowerCase())).join('');
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('🙃 Mocked').setDescription(`*"${mocked}"* — ${interaction.user}`);
    return interaction.reply({ embeds: [embed] });
  },
};
