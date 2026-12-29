const { SlashCommandBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');
const { SHOP_ITEMS, item, buyItem } = require('../../shop');

module.exports = {
  category: 'Economy',
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('buy')
    .setDescription('Buy a shop item')
    .addStringOption((o) => o.setName('item').setDescription('Item id').setRequired(true).addChoices(...SHOP_ITEMS.map((i) => ({ name: `${i.name} (${i.price} 🪙)`, value: i.id })))),
  async execute({ client, interaction }) {
    const id = interaction.options.getString('item');
    try {
      return await buyItem(client, interaction, id);
    } catch (e) {
      return err(interaction, e.message);
    }
  },
};
