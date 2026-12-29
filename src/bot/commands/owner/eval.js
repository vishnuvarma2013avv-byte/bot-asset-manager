const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { truncate } = require('../../../utils/embed');

module.exports = {
  category: 'Owner',
  ownerOnly: true,
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('eval')
    .setDescription('Evaluate JavaScript (owner only)')
    .addStringOption((o) => o.setName('code').setDescription('Code to run').setRequired(true)),
  async execute({ client, interaction }) {
    const code = interaction.options.getString('code');
    await interaction.deferReply();
    try {
      const fn = new Function('client', 'interaction', 'require', 'fetch', `return (async () => { ${code} })();`);
      const result = await fn(client, interaction, require, fetch);
      const text = result === undefined ? 'undefined' : typeof result === 'string' ? result : JSON.stringify(result, null, 2) ?? String(result);
      const embed = new EmbedBuilder().setColor(client.config.colors.success).setTitle('✅ eval').setDescription(`\`\`\`js\n${truncate(text, 3800)}\n\`\`\``);
      return interaction.editReply({ embeds: [embed] });
    } catch (e) {
      const embed = new EmbedBuilder().setColor(client.config.colors.error).setTitle('❌ eval error').setDescription(`\`\`\`\n${truncate(String(e.stack || e), 3800)}\n\`\`\``);
      return interaction.editReply({ embeds: [embed] });
    }
  },
};
