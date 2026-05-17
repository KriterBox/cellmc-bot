const {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const config = require('../../config.json');
const { sendRegulamin } = require('../regulamin/sendRegulamin');
const { startKonkurs } = require('../konkursy/konkursManager');

module.exports = {
  name: 'messageCreate',

  async execute(message) {
    if (message.author.bot) return;

    // Auto embed z reakcjami na kanale z pomysłami
    if (message.channel.id === config.ideasChannelId) {
      const embed = new EmbedBuilder()
        .setTitle('💡 Nowy pomysł')
        .setDescription(message.content)
        .setColor('#F1C40F')
        .setAuthor({
          name: message.member.displayName,
          iconURL: message.author.displayAvatarURL({ dynamic: true }),
        })
        .setFooter({ text: `Głosuj używając reakcji poniżej` })
        .setTimestamp();

      await message.delete().catch(() => null);
      const sent = await message.channel.send({ embeds: [embed] });

      await sent.react('👍');
      await sent.react('👎');
      await sent.react('💭');
      return;
    }

    // Komenda !regulamin
    if (message.content === '!regulamin') {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ content: '❌ Nie masz uprawnień do tej komendy.' });
      }
      const regulaminChannel = message.guild.channels.cache.get(config.regulaminChannelId);
      if (!regulaminChannel) return message.reply({ content: '❌ Nie znaleziono kanału regulaminu.' });
      await sendRegulamin(regulaminChannel);
      await message.delete().catch(() => null);
      return;
    }

    // Komenda !konkurs <nagroda> <czas>
    if (message.content.startsWith('!konkurs')) {
      if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        return message.reply({ content: '❌ Nie masz uprawnień do tej komendy.' });
      }
      const args = message.content.split(' ').slice(1);
      if (args.length < 2) {
        return message.reply({ content: '❌ Użycie: `!konkurs <nagroda> <czas>` np. `!konkurs VIP 24h`' });
      }
      const czas = args.pop();
      const nagroda = args.join(' ');
      await startKonkurs(message, nagroda, czas);
      return;
    }

    // Komenda !ticketpanel
    if (message.content !== '!ticketpanel') return;

    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return message.reply({ content: '❌ Nie masz uprawnień do tej komendy.' });
    }
    const embed = new EmbedBuilder()
      .setTitle('🎫 System Ticketów')
      .setDescription(
        'Potrzebujesz pomocy? Wybierz kategorię z menu poniżej, aby otworzyć prywatny ticket.\n\n' +
        '> Nasz staff odpowie tak szybko jak to możliwe.'
      )
      .setColor(config.colors.primary)
      .addFields(
        { name: '🎮 Media', value: 'Sprawy związane z mediami', inline: true },
        { name: '🐛 Błąd', value: 'Zgłoś błąd na serwerze', inline: true },
        { name: '🚨 Cheater', value: 'Zgłoś gracza', inline: true },
        { name: '💾 Backup', value: 'Prośba o backup', inline: true },
        { name: '❓ Pytanie', value: 'Ogólne pytania', inline: true },
      )
      .setFooter({ text: 'Jeden ticket na kategorię' })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('ticket_select')
        .setPlaceholder('📩 Wybierz kategorię ticketu...')
        .addOptions(
          new StringSelectMenuOptionBuilder()
            .setLabel('Media')
            .setDescription('Sprawy związane z mediami')
            .setEmoji('🎮')
            .setValue('media'),
          new StringSelectMenuOptionBuilder()
            .setLabel('Błąd')
            .setDescription('Zgłoś błąd na serwerze')
            .setEmoji('🐛')
            .setValue('bug'),
          new StringSelectMenuOptionBuilder()
            .setLabel('Cheater')
            .setDescription('Zgłoś gracza łamiącego zasady')
            .setEmoji('🚨')
            .setValue('cheater'),
          new StringSelectMenuOptionBuilder()
            .setLabel('Backup')
            .setDescription('Prośba o backup danych')
            .setEmoji('💾')
            .setValue('backup'),
          new StringSelectMenuOptionBuilder()
            .setLabel('Pytanie')
            .setDescription('Ogólne pytania do staffu')
            .setEmoji('❓')
            .setValue('question'),
        )
    );

    await message.channel.send({ embeds: [embed], components: [row] });
    await message.delete().catch(() => null);
  },
};
