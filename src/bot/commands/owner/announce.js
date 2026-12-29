const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  category: 'Owner',
  ownerOnly: true,
  cooldown: 30,
  data: new SlashCommandBuilder()
    .setName('announce')
    .setDescription('Announce to every server (owner only)')
    .addStringOption((o) => o.setName('text').setDescription('Announcement').setRequired(true)),
  async execute({ client, interaction }) {
    const text = interaction.options.getString('text');
    let sent = 0;
    const embed = new EmbedBuilder().setColor(client.config.colors.primary).setTitle('📢 Announcement').setDescription(text).setTimestamp();
    for (const guild of client.guilds.cache.values()) {
      const settings = client.db.getGuild(guild.id);
      const target = settings.logChannel || guild.systemChannelId;
      const ch = target ? guild.channels.cache.get(target) : null;
      if (ch) {
        try {
          await ch.send({ embeds: [embed] });
          sent++;
          continue;
        } catch { /* try next */ }
      }
      const fallback = guild.channels.cache.find((c) => c.isTextBased() && c.permissionsFor(guild.members.me)?.has('SendMessages'));
      if (fallback) {
        try {
          await fallback.send({ embeds: [embed] });
          sent++;
        } catch { /* nope */ }
      }
    }
    const out = new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Announcement sent to **${sent}** server(s).`);
    return interaction.reply({ embeds: [out] });
  },
};
