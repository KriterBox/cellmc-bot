const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../../config.json');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Sprawdź opóźnienie bota'),

  async execute(interaction) {
    const sent = await interaction.reply({ content: 'Mierzę ping...', fetchReply: true });
    const latency = sent.createdTimestamp - interaction.createdTimestamp;

    const embed = new EmbedBuilder()
      .setTitle('🏓 Pong!')
      .setColor(config.colors.primary)
      .addFields(
        { name: 'Opóźnienie bota', value: `\`${latency}ms\``, inline: true },
        { name: 'API Latency', value: `\`${interaction.client.ws.ping}ms\``, inline: true }
      )
      .setTimestamp();

    await interaction.editReply({ content: '', embeds: [embed] });
  },
};
