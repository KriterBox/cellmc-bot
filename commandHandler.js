const { EmbedBuilder } = require('discord.js');
const config = require('../../config.json');
const { createTicket, closeTicket } = require('../tickets/ticketManager');
const { handleJoin } = require('../konkursy/konkursManager');

module.exports = {
  name: 'interactionCreate',

  async execute(interaction, client) {
    // Obsługa komend slash
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      try {
        await command.execute(interaction);
      } catch (err) {
        console.error(err);
        const reply = { content: '❌ Wystąpił błąd podczas wykonywania komendy.', ephemeral: true };
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(reply);
        } else {
          await interaction.reply(reply);
        }
      }
      return;
    }

    // Obsługa dropdown menu ticketów
    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_select') {
      const category = interaction.values[0];
      await createTicket(interaction, category);
      return;
    }

    // Obsługa przycisków
    if (interaction.isButton()) {
      // Przycisk weryfikacji
      if (interaction.customId === 'verify') {
        const member = interaction.member;
        const role = interaction.guild.roles.cache.get(config.verifiedRoleId);

        if (!role) {
          return interaction.reply({ content: '❌ Rola weryfikacji nie została znaleziona. Skontaktuj się z adminem.', ephemeral: true });
        }

        if (member.roles.cache.has(config.verifiedRoleId)) {
          return interaction.reply({ content: '✅ Jesteś już zweryfikowany!', ephemeral: true });
        }

        try {
          await member.roles.add(role);

          const embed = new EmbedBuilder()
            .setTitle('✅ Weryfikacja zakończona!')
            .setDescription(`Witaj na serwerze, ${member}! Masz teraz pełny dostęp.`)
            .setColor(config.colors.success)
            .setTimestamp();

          await interaction.reply({ embeds: [embed], ephemeral: true });
        } catch (err) {
          console.error('Błąd nadawania roli:', err);
          await interaction.reply({ content: '❌ Nie udało się nadać roli. Sprawdź uprawnienia bota.', ephemeral: true });
        }
      }

      // Przycisk zamykania ticketu
      if (interaction.customId === 'ticket_close') {
        await closeTicket(interaction);
      }

      // Przycisk dołączenia do konkursu
      if (interaction.customId === 'konkurs_join') {
        await handleJoin(interaction);
      }
    }
  },
};
