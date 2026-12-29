const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { SHOP_ITEMS } = require('../../shop');

module.exports = {
  category: 'Economy',
  cooldown: 5,
  data: new SlashCommandBuilder().setName('shop').setDescription('Browse the role shop'),
  async execute({ client, interaction }) {
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary)
      .setTitle('🛍️ Role shop')
      .setDescription(SHOP_ITEMS.map((i) => `**${i.name}** — ${i.price.toLocaleString()} 🪙\n*${i.description}*`).join('\n\n'))
      .setFooter({ text: 'Click a button to buy, or use /buy <item>' });
    const row = new ActionRowBuilder();
    for (const item of SHOP_ITEMS) {
      row.addComponents(new ButtonBuilder().setCustomId(`shop_buy:${item.id}`).setLabel(item.name).setStyle(ButtonStyle.Primary));
    }
    return interaction.reply({ embeds: [embed], components: row.components.length ? [row] : [] });
  },
};
