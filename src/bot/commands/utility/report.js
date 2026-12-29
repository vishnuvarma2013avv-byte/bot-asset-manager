const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Utility',
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('report')
    .setDescription('Report a bug or issue to the staff')
    .addStringOption((o) => o.setName('text').setDescription('Describe the issue').setRequired(true)),
  async execute({ client, interaction }) {
    const text = interaction.options.getString('text');
    const settings = client.db.getGuild(interaction.guildId);
    const targets = [settings.logChannel, interaction.channelId].filter(Boolean);
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.warn)
      .setTitle('🐞 Bug report')
      .setDescription(text)
      .setFooter({ text: `${interaction.user.tag} • ${interaction.guild.name} • ${interaction.user.id}` });
    let sent = false;
    for (const chId of targets) {
      const ch = interaction.guild.channels.cache.get(chId);
      if (ch) {
        try { await ch.send({ embeds: [embed] }); sent = true; } catch { /* no perms */ }
        if (sent) break;
      }
    }
    if (!sent && client.config.ownerIds.length) {
      try {
        const owner = await client.users.fetch(client.config.ownerIds[0]);
        await owner.send({ embeds: [embed] });
        sent = true;
      } catch { /* nope */ }
    }
    if (!sent) return err(interaction, 'Could not deliver the report.');
    return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription('✅ Report sent to staff.')] });
  },
};
