const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } = require('discord.js');
const config = require('../../config.json');
const { sendRegulamin } = require('../regulamin/sendRegulamin');

module.exports = {
  name: 'ready',
  once: true,

  async execute(client) {
    console.log(`✅ Zalogowano jako ${client.user.tag}`);
    client.user.setActivity('Bot stworzony przez KriterBox', { type: 3 }); // WATCHING

    // Wyślij panel weryfikacji na kanał weryfikacji
    const verifyChannel = await client.channels.fetch(config.verificationChannelId).catch(() => null);
    if (verifyChannel) {
      const messages = await verifyChannel.messages.fetch({ limit: 10 });
      const existing = messages.find(m => m.author.id === client.user.id && m.embeds.length > 0);
      
      if (!existing) {
        const embed = new EmbedBuilder()
          .setTitle('✅ Weryfikacja')
          .setDescription('Aby uzyskać dostęp do serwera, kliknij przycisk poniżej i zaakceptuj regulamin.')
          .setColor(config.colors.primary)
          .addFields({ name: 'Dlaczego weryfikacja?', value: 'Chronimy serwer przed botami i spamem.' })
          .setFooter({ text: 'Kliknij przycisk aby się zweryfikować' })
          .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId('verify')
            .setLabel('✅ Zweryfikuj się')
            .setStyle(ButtonStyle.Success)
        );

        await verifyChannel.send({ embeds: [embed], components: [row] });
      }
    }

    // Wyślij panel ticketów na kanał ticketów
    const ticketChannel = await client.channels.fetch(config.ticketPanelChannelId).catch(() => null);
    if (ticketChannel) {
      const messages = await ticketChannel.messages.fetch({ limit: 10 });
      const existing = messages.find(m => m.author.id === client.user.id && m.embeds.length > 0);
      
      if (!existing) {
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
              new StringSelectMenuOptionBuilder().setLabel('Media').setDescription('Sprawy związane z mediami').setEmoji('🎮').setValue('media'),
              new StringSelectMenuOptionBuilder().setLabel('Błąd').setDescription('Zgłoś błąd na serwerze').setEmoji('🐛').setValue('bug'),
              new StringSelectMenuOptionBuilder().setLabel('Cheater').setDescription('Zgłoś gracza łamiącego zasady').setEmoji('🚨').setValue('cheater'),
              new StringSelectMenuOptionBuilder().setLabel('Backup').setDescription('Prośba o backup danych').setEmoji('💾').setValue('backup'),
              new StringSelectMenuOptionBuilder().setLabel('Pytanie').setDescription('Ogólne pytania do staffu').setEmoji('❓').setValue('question'),
            )
        );

        await ticketChannel.send({ embeds: [embed], components: [row] });
      }
    }

    // Wyślij regulamin
    const regulaminChannel = await client.channels.fetch(config.regulaminChannelId).catch(() => null);
    if (regulaminChannel) await sendRegulamin(regulaminChannel);
  },
};
