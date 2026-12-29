const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { err } = require('../../../utils/embed');

const CODES = {
  0: '☀️ Clear', 1: '🌤️ Mostly clear', 2: '⛅ Partly cloudy', 3: '☁️ Overcast',
  45: '🌫️ Fog', 48: '🌫️ Icy fog', 51: '🌦️ Light drizzle', 53: '🌧️ Drizzle', 55: '🌧️ Heavy drizzle',
  61: '🌧️ Light rain', 63: '🌧️ Rain', 65: '🌧️ Heavy rain', 66: '🌧️ Freezing rain', 67: '🌧️ Freezing rain',
  71: '🌨️ Light snow', 73: '🌨️ Snow', 75: '❄️ Heavy snow', 77: '🌨️ Snow grains',
  80: '🌦️ Light showers', 81: '🌧️ Showers', 82: '⛈️ Violent showers',
  85: '🌨️ Snow showers', 86: '🌨️ Snow showers', 95: '⛈️ Thunderstorm', 96: '⛈️ Thunderstorm + hail', 99: '⛈️ Thunderstorm + hail',
};

module.exports = {
  category: 'Utility',
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName('weather')
    .setDescription('Current weather for a city (no API key needed)')
    .addStringOption((o) => o.setName('city').setDescription('City name').setRequired(true)),
  async execute({ client, interaction }) {
    const city = interaction.options.getString('city');
    await interaction.deferReply();
    try {
      const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`).then((r) => r.json());
      if (!geo.results?.length) return err(interaction, `No city found for "${city}".`);
      const { latitude, longitude, name, country } = geo.results[0];
      const wx = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relativehumidity_2m,apparent_temperature&timeformat=auto&forecast_days=1`).then((r) => r.json());
      const cur = wx.current_weather;
      const idx = (wx.hourly?.time || []).indexOf(cur.time);
      const humidity = idx >= 0 ? wx.hourly.relativehumidity_2m[idx] : null;
      const feels = idx >= 0 ? Math.round(wx.hourly.apparent_temperature[idx]) : null;
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.primary)
        .setTitle(`🌤️ Weather — ${name}, ${country || ''}`)
        .addFields(
          { name: 'Condition', value: CODES[cur.weathercode] || `Code ${cur.weathercode}`, inline: true },
          { name: 'Temperature', value: `${cur.temperature}°C${feels !== null ? ` (feels ${feels}°C)` : ''}`, inline: true },
          { name: 'Wind', value: `${cur.windspeed} km/h`, inline: true },
        );
      if (humidity !== null) embed.addFields({ name: 'Humidity', value: `${humidity}%`, inline: true });
      return interaction.editReply({ embeds: [embed] });
    } catch (e) {
      return err(interaction, `Weather lookup failed: ${e.message}`);
    }
  },
};
