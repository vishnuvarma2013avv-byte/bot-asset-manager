const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../../../config');

module.exports = {
  category: 'Utility',
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('List all commands or show details for one')
    .addStringOption((o) => o.setName('command').setDescription('Command name to inspect').setAutocomplete(true)),
  async execute({ client, interaction }) {
    const name = interaction.options.getString('command');
    if (name) {
      const cmd = client.commands.get(name.toLowerCase());
      if (!cmd) return interaction.reply({ embeds: [new EmbedBuilder().setColor(config.colors.error).setDescription(`No command named \`${name}\`.`)] });
      const embed = new EmbedBuilder()
        .setColor(config.colors.primary)
        .setTitle(`/${cmd.data.name}`)
        .setDescription(cmd.data.description || 'No description.')
        .addFields(
          { name: 'Category', value: cmd.category || '—', inline: true },
          { name: 'Cooldown', value: `${cmd.cooldown || 0}s`, inline: true },
          { name: 'Owner only', value: cmd.ownerOnly ? 'Yes' : 'No', inline: true },
        )
        .setFooter({ text: `Permissions: ${cmd.permissions?.join(', ') || 'none'}` });
      return interaction.reply({ embeds: [embed] });
    }
    const byCat = {};
    for (const cmd of client.commands.values()) {
      const cat = cmd.category || 'Other';
      (byCat[cat] = byCat[cat] || []).push(`\`/${cmd.data.name}\``);
    }
    const embed = new EmbedBuilder()
      .setColor(config.colors.primary)
      .setTitle('📚 Command list')
      .setDescription(`**${client.commands.size}** commands • use \`/help <command>\` for details`)
      .setTimestamp();
    for (const [cat, list] of Object.entries(byCat)) {
      embed.addFields({ name: cat, value: list.sort().join(' ') });
    }
    return interaction.reply({ embeds: [embed] });
  },
  async autocomplete({ client, interaction }) {
    const focused = interaction.options.getFocused().toLowerCase();
    const names = client.commands.map((c) => c.data.name).filter((n) => n.startsWith(focused)).slice(0, 25);
    return interaction.respond(names.map((n) => ({ name: n, value: n })));
  },
};
