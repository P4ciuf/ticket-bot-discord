import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  ModalSubmitInteraction,
  TextChannel,
} from "discord.js";
import { Modal } from "../../types/interactions";

export default {
  customId: (id) => id.startsWith("ticket_setup"),
  execute: async (interaction: ModalSubmitInteraction) => {
    await interaction.deferReply({ flags: 64 });
    const embedTitle = interaction.fields.getTextInputValue("ticket_panel_title");
    const embedDescription = interaction.fields.getTextInputValue("ticket_panel_description");
    const channelId = interaction.customId.split("-")[1];
    const buttonLabel = interaction.fields.getTextInputValue("ticket_panel_button_label");

    if (!channelId) return;
    const channel = interaction.guild?.channels.cache.get(channelId) as TextChannel;
    if (!channel) return;
    await channel.send({
      embeds: [
        new EmbedBuilder().setTitle(embedTitle).setDescription(embedDescription).setFooter({
          text: "Made by P4ciuf",
        }),
      ],
      components: [
        new ActionRowBuilder<ButtonBuilder>().addComponents(
          new ButtonBuilder()
            .setCustomId("create_ticket")
            .setLabel(buttonLabel)
            .setStyle(ButtonStyle.Primary),
        ),
      ],
    });

    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setTitle("Ticket Panel Setup")
          .setDescription("Ticket panel setup completed")
          .setFooter({
            text: "Made by P4ciuf",
          }),
      ],
    });
  },
} satisfies Modal;
