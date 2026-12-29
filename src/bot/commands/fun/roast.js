const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { pick } = require('../../../utils/embed');

const ROASTS = [
  'You bring everyone together… to collectively say "oof".',
  'You\'re not stupid — you just have bad luck when thinking.',
  'If laughter is the best medicine, your face must be curing the world.',
  'You have the perfect face for radio.',
  'You\'re like a cloud: when you disappear, it\'s a beautiful day.',
  'I\'d agree with you, but then we\'d both be wrong.',
  'You bring much-needed joy… every time you leave the room.',
  'You have something on your face… no, it\'s just your face.',
];

module.exports = {
  category: 'Fun',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('roast')
    .setDescription('Roast someone (playful)')
    .addUserOption((o) => o.setName('user').setDescription('Who to roast')),
  async execute({ client, interaction }) {
    const target = interaction.options.getUser('user') || interaction.user;
    const embed = new EmbedBuilder().setColor(client.config.colors.error).setTitle('🔥 Roast').setDescription(`${target} — ${pick(ROASTS)}`);
    return interaction.reply({ embeds: [embed] });
  },
};
