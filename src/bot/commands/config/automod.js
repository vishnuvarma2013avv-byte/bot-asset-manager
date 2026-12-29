const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

module.exports = {
  category: 'Config',
  permissions: [PermissionFlagsBits.ManageGuild],
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('automod')
    .setDescription('Configure automatic moderation')
    .addSubcommand((s) => s.setName('toggle').setDescription('Enable/disable automod').addBooleanOption((o) => o.setName('enabled').setDescription('On/off')))
    .addSubcommand((s) => s.setName('status').setDescription('Show automod settings'))
    .addSubcommand((s) => s.setName('spam').setDescription('Toggle anti-spam').addBooleanOption((o) => o.setName('enabled').setDescription('On/off').setRequired(true)))
    .addSubcommand((s) => s.setName('links').setDescription('Toggle anti-link').addBooleanOption((o) => o.setName('enabled').setDescription('On/off').setRequired(true)))
    .addSubcommand((s) => s.setName('invites').setDescription('Toggle anti-invite').addBooleanOption((o) => o.setName('enabled').setDescription('On/off').setRequired(true)))
    .addSubcommand((s) => s.setName('caps').setDescription('Toggle anti-caps').addBooleanOption((o) => o.setName('enabled').setDescription('On/off').setRequired(true)))
    .addSubcommand((s) => s.setName('mentions').setDescription('Toggle anti-mention-spam').addBooleanOption((o) => o.setName('enabled').setDescription('On/off').setRequired(true)))
    .addSubcommand((s) => s.setName('logchannel').setDescription('Where infractions are logged').addChannelOption((o) => o.setName('channel').setDescription('Log channel')))
    .addSubcommandGroup((g) => g.setName('badwords').setDescription('Bad word filter')
      .addSubcommand((s) => s.setName('add').setDescription('Add a word').addStringOption((o) => o.setName('word').setDescription('Word/phrase').setRequired(true)))
      .addSubcommand((s) => s.setName('remove').setDescription('Remove a word').addStringOption((o) => o.setName('word').setDescription('Word/phrase').setRequired(true)))
      .addSubcommand((s) => s.setName('list').setDescription('List bad words')))
    .addSubcommandGroup((g) => g.setName('whitelist').setDescription('Channels/roles that bypass automod')
      .addSubcommand((s) => s.setName('add').setDescription('Whitelist a channel or role')
        .addChannelOption((o) => o.setName('channel').setDescription('Channel'))
        .addRoleOption((o) => o.setName('role').setDescription('Role')))
      .addSubcommand((s) => s.setName('remove').setDescription('Remove a whitelist entry')
        .addChannelOption((o) => o.setName('channel').setDescription('Channel'))
        .addRoleOption((o) => o.setName('role').setDescription('Role')))
      .addSubcommand((s) => s.setName('list').setDescription('List whitelist')))
    .addSubcommandGroup((g) => g.setName('punish').setDescription('What happens on a violation')
      .addSubcommand((s) => s.setName('delete').setDescription('Delete the message').addBooleanOption((o) => o.setName('enabled').setDescription('On/off').setRequired(true)))
      .addSubcommand((s) => s.setName('warn').setDescription('Warn the user').addBooleanOption((o) => o.setName('enabled').setDescription('On/off').setRequired(true)))
      .addSubcommand((s) => s.setName('timeout').setDescription('Timeout minutes on 3rd+ warn (0 = off)').addIntegerOption((o) => o.setName('minutes').setDescription('Minutes').setRequired(true).setMinValue(0).setMaxValue(10080)))),
  async execute({ client, interaction }) {
    const settings = client.db.getGuild(interaction.guildId);
    const am = settings.automod;
    const group = interaction.options.getSubcommandGroup(false);
    const sub = interaction.options.getSubcommand();
    const b = (v) => (v === null ? null : Boolean(v));

    if (!group) {
      if (sub === 'toggle') {
        const v = interaction.options.getBoolean('enabled');
        am.enabled = v === null ? !am.enabled : v;
      } else if (sub === 'spam') am.antiSpam = interaction.options.getBoolean('enabled');
      else if (sub === 'links') am.antiLink = interaction.options.getBoolean('enabled');
      else if (sub === 'invites') am.antiInvite = interaction.options.getBoolean('enabled');
      else if (sub === 'caps') am.antiCaps = interaction.options.getBoolean('enabled');
      else if (sub === 'mentions') am.antiMentions = interaction.options.getBoolean('enabled');
      else if (sub === 'logchannel') {
        const ch = interaction.options.getChannel('channel');
        settings.logChannel = ch ? ch.id : null;
      } else if (sub === 'status') {
        const lines = [
          `**Automod:** ${am.enabled ? '🟢 on' : '🔴 off'}`,
          `Anti-spam: ${am.antiSpam ? 'on' : 'off'} • Anti-invite: ${am.antiInvite ? 'on' : 'off'} • Anti-link: ${am.antiLink ? 'on' : 'off'}`,
          `Anti-caps: ${am.antiCaps ? 'on' : 'off'} • Anti-mentions: ${am.antiMentions ? 'on' : 'off'}`,
          `Bad words: ${am.badWords.length ? am.badWords.join(', ') : 'none'}`,
          `Whitelist: ${am.whitelist.length ? am.whitelist.map((w) => `${w.type} ${w.id}`).join(', ') : 'none'}`,
          `Punish: delete=${am.punish.delete ? 'on' : 'off'} warn=${am.punish.warn ? 'on' : 'off'} timeout=${am.punish.timeout || 'off'}m`,
          `Log channel: ${settings.logChannel ? `<#${settings.logChannel}>` : 'none'}`,
        ];
        return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.primary).setTitle('🛡️ Automod settings').setDescription(lines.join('\n'))] });
      } else {
        return err(interaction, 'Unknown subcommand.');
      }
      await client.db.save();
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Automod ${sub} updated.`)] });
    }

    if (group === 'badwords') {
      const word = interaction.options.getString('word')?.toLowerCase().trim();
      if (sub === 'list') {
        return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.primary).setTitle('📕 Bad words').setDescription(am.badWords.length ? am.badWords.join(', ') : 'No bad words configured.')] });
      }
      if (sub === 'add') {
        if (!word) return err(interaction, 'Word cannot be empty.');
        if (!am.badWords.includes(word)) am.badWords.push(word);
      } else if (sub === 'remove') {
        am.badWords = am.badWords.filter((w) => w !== word);
      }
      await client.db.save();
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Bad word "${word}" ${sub === 'add' ? 'added' : 'removed'}.`)] });
    }

    if (group === 'whitelist') {
      const ch = interaction.options.getChannel('channel');
      const role = interaction.options.getRole('role');
      const target = ch ? { type: 'channel', id: ch.id } : role ? { type: 'role', id: role.id } : null;
      if (sub === 'list') {
        return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.primary).setTitle('⚪ Whitelist').setDescription(am.whitelist.length ? am.whitelist.map((w) => `• ${w.type} \`${w.id}\``).join('\n') : 'Empty.')] });
      }
      if (!target) return err(interaction, 'Provide a channel or role.');
      if (sub === 'add') {
        if (!am.whitelist.some((w) => w.type === target.type && w.id === target.id)) am.whitelist.push(target);
      } else {
        am.whitelist = am.whitelist.filter((w) => !(w.type === target.type && w.id === target.id));
      }
      await client.db.save();
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Whitelist ${sub === 'add' ? 'updated — entry added' : 'entry removed'}.`)] });
    }

    if (group === 'punish') {
      if (sub === 'delete') am.punish.delete = interaction.options.getBoolean('enabled');
      if (sub === 'warn') am.punish.warn = interaction.options.getBoolean('enabled');
      if (sub === 'timeout') am.punish.timeout = interaction.options.getInteger('minutes');
      await client.db.save();
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(client.config.colors.success).setDescription(`✅ Punishment "${sub}" updated.`)] });
    }
  },
};
