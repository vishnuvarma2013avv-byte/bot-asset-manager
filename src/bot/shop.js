const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

// items are per-guild roles created on first purchase
const SHOP_ITEMS = [
  { id: 'gold', name: '⭐ Gold Member', price: 5000, color: 0xffd700, description: 'Shiny gold name + bragging rights' },
  { id: 'ruby', name: '💎 Ruby Member', price: 15000, color: 0xe0115f, description: 'Rare ruby name color' },
  { id: 'vip', name: '👑 VIP', price: 25000, color: 0x9b59b6, description: 'The VIP treatment' },
  { id: 'legend', name: '🔥 Legend', price: 50000, color: 0xff5733, description: 'Top-tier flex' },
];

function item(id) {
  return SHOP_ITEMS.find((i) => i.id === id);
}

async function getShopRole(client, guild, itemId) {
  const settings = client.db.getGuild(guild.id);
  if (!settings.shopRoles) settings.shopRoles = {};
  const existing = settings.shopRoles[itemId];
  if (existing) {
    const role = guild.roles.cache.get(existing);
    if (role) return role;
  }
  const it = item(itemId);
  const role = await guild.roles.create({
    name: it.name,
    color: it.color,
    hoist: true,
    reason: 'Shop item',
  });
  settings.shopRoles[itemId] = role.id;
  await client.db.save();
  return role;
}

async function buyItem(client, interaction, itemId) {
  const it = item(itemId);
  if (!it) return interaction.reply({ content: 'Unknown item.', ephemeral: true });
  const user = client.db.getUser(interaction.user.id);
  if (user.coins < it.price) {
    return interaction.reply({ content: `You need **${it.price}** 🪙 (you have ${user.coins}).`, ephemeral: true });
  }
  if (interaction.member.roles.cache.has((client.db.getGuild(interaction.guildId).shopRoles || {})[it.id])) {
    return interaction.reply({ content: 'You already own this item.', ephemeral: true });
  }
  if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageRoles)) {
    return interaction.reply({ content: 'I need the **Manage Roles** permission to sell roles.', ephemeral: true });
  }
  const role = await getShopRole(client, interaction.guild, it.id);
  if (role.position >= interaction.guild.members.me.roles.highest.position) {
    return interaction.reply({ content: 'My role is too low to assign that item — ask an admin to move my role up.', ephemeral: true });
  }
  user.coins -= it.price;
  await client.db.save();
  await interaction.member.roles.add(role);
  const embed = new EmbedBuilder().setColor(client.config.colors.success).setTitle('🛍️ Purchase complete').setDescription(`You bought **${it.name}** for ${it.price} 🪙`);
  if (interaction.isButton()) return interaction.reply({ embeds: [embed], ephemeral: true });
  return interaction.reply({ embeds: [embed] });
}

module.exports = { SHOP_ITEMS, item, buyItem };
