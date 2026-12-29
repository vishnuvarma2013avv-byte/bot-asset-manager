const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'AI',
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName('ai')
    .setDescription('Configure the AI for this server')
    .addSubcommand((s) => s.setName('status').setDescription('Show AI settings'))
    .addSubcommand((s) => s.setName('channel').setDescription('Set the auto-reply channel')
      .addChannelOption((o) => o.setName('channel').setDescription('Channel (leave empty to remove)')))
    .addSubcommand((s) => s.setName('persona').setDescription('Set the AI personality/system prompt')
      .addStringOption((o) => o.setName('text').setDescription('System prompt').setRequired(true).setMaxLength(1000)))
    .addSubcommand((s) => s.setName('mode').setDescription('AI behavior')
      .addStringOption((o) => o.setName('mode').setDescription('Mode').setRequired(true).addChoices({ name: 'reply (mentions/DM only)', value: 'reply' }, { name: 'chat (talks in AI channel)', value: 'chat' })))
    .addSubcommand((s) => s.setName('model').setDescription('Set the AI model at runtime')
      .addStringOption((o) => o.setName('name').setDescription('Model name, e.g. gpt-4o-mini').setRequired(true))),
  async execute({ client, interaction }) {
    const settings = client.db.getGuild(interaction.guildId);
    const sub = interaction.options.getSubcommand();
    if (sub === 'status') {
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.primary)
        .setTitle('🧠 AI settings')
        .addFields(
          { name: 'Auto-reply channel', value: settings.ai.channel ? `<#${settings.ai.channel}>` : 'None', inline: true },
          { name: 'Mode', value: `\`${settings.ai.mode}\``, inline: true },
          { name: 'Model', value: `\`${client.ai.getModel()}\``, inline: true },
          { name: 'Backend', value: client.config.ai.apiKey ? 'API (OpenAI-compatible)' : 'offline brain', inline: true },
          { name: 'Persona', value: settings.ai.persona?.slice(0, 500) || '—', inline: false },
        );
      return interaction.reply({ embeds: [embed] });
    }
    if (sub === 'channel') {
      const ch = interaction.options.getChannel('channel');
      settings.ai.channel = ch ? ch.id : null;
      await client.db.save();
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription(ch ? `✅ AI auto-reply channel set to <#${ch.id}>.` : '✅ AI auto-reply channel removed.')] });
    }
    if (sub === 'persona') {
      const text = interaction.options.getString('text');
      settings.ai.persona = text;
      await client.db.save();
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription('✅ Persona updated.')] });
    }
    if (sub === 'mode') {
      const mode = interaction.options.getString('mode');
      settings.ai.mode = mode;
      await client.db.save();
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ AI mode set to \`${mode}\`.${mode === 'chat' && !settings.ai.channel ? '\n⚠️ Set an auto-reply channel with `/ai channel`.' : ''}`)] });
    }
    if (sub === 'model') {
      const name = interaction.options.getString('name');
      await client.ai.setModel(name);
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Model set to \`${name}\`.`)] });
    }
  },
};
