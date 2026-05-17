const { EmbedBuilder } = require('discord.js');
const config = require('../../config.json');

module.exports = {
  name: 'guildMemberAdd',

  async execute(member) {
    const welcomeChannel = await member.guild.channels.fetch(config.welcomeChannelId).catch(() => null);
    if (!welcomeChannel) return;

    const embed = new EmbedBuilder()
      .setTitle('👋 Nowy członek!')
      .setDescription(`Witaj na serwerze, ${member}!\nUdaj się na kanał weryfikacji, aby uzyskać dostęp.`)
      .setColor(config.colors.primary)
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
      .addFields(
        { name: 'Użytkownik', value: `${member.user.tag}`, inline: true },
        { name: 'Dołączył', value: `<t:${Math.floor(Date.now() / 1000)}:R>`, inline: true },
        { name: 'Liczba członków', value: `${member.guild.memberCount}`, inline: true }
      )
      .setFooter({ text: member.guild.name })
      .setTimestamp();

    await welcomeChannel.send({ embeds: [embed] });
  },
};
