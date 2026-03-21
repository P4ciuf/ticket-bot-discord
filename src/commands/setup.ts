import {
  ActionRowBuilder,
  ChannelType,
  InteractionContextType,
  ModalBuilder,
  PermissionFlagsBits,
  SlashCommandBuilder,
  TextInputBuilder,
  TextInputStyle,
} from "discord.js";
import { Command } from "../types/interactions";
import { createErrorEmbed } from "../utils/embedCreate";
import { upsertTicketConfig } from "../services/ticket";

export default {
  data: new SlashCommandBuilder()
    .setName("setup")
    .setDescription("Setup the ticket system")
    .addChannelOption((option) =>
      option
        .setName("channel")
        .setDescription("The channel where the ticket panel will be sent")
        .setRequired(true),
    )
    .addChannelOption((option) =>
      option
        .setName("transcript_channel")
        .setDescription("The channel where the ticket transcript will be sent"),
    )
    .addChannelOption((option) =>
      option
        .setName("ticket_category")
        .setDescription("The category where the ticket channel will be created"),
    )
    .addRoleOption((option) =>
      option.setName("support_role_1").setDescription("Support role 1").setRequired(false),
    )
    .addRoleOption((option) =>
      option.setName("support_role_2").setDescription("Support role 2").setRequired(false),
    )
    .addRoleOption((option) =>
      option.setName("support_role_3").setDescription("Support role 3").setRequired(false),
    )
    .addRoleOption((option) =>
      option.setName("support_role_4").setDescription("Support role 4").setRequired(false),
    )
    .addRoleOption((option) =>
      option.setName("support_role_5").setDescription("Support role 5").setRequired(false),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .setContexts(InteractionContextType.Guild),
  execute: async (interaction) => {
    if (!interaction.channel || !interaction.guild) {
      await interaction.reply({
        embeds: [await createErrorEmbed()],
      });
      return;
    }

    const channelId = interaction.options.getChannel("channel")?.id || interaction.channel.id;
    const channel = interaction.guild.channels.cache.get(channelId);

    const transcriptChannelId = interaction.options.getChannel("transcript_channel");
    const ticketCategory = interaction.options.getChannel("ticket_category");
    const roles = [
      interaction.options.getRole("support_role_1"),
      interaction.options.getRole("support_role_2"),
      interaction.options.getRole("support_role_3"),
      interaction.options.getRole("support_role_4"),
      interaction.options.getRole("support_role_5"),
    ].filter((role) => role !== null);

    if (!channel?.isTextBased()) {
      await interaction.reply({
        embeds: [await createErrorEmbed()],
      });
      return;
    }

    if (ticketCategory) {
      if (ticketCategory.type !== ChannelType.GuildCategory) {
        await interaction.reply({
          embeds: [await createErrorEmbed("Ticket category must be a category")],
        });
        return;
      }
    }

    await upsertTicketConfig(interaction.guild, {
      guildId: interaction.guild.id,
      transcriptChannelId: transcriptChannelId?.id || null,
      categoryId: ticketCategory?.id || null,
      ...(roles.length > 0 && {
        ticketSupportRoles: { create: roles.map((role) => ({ roleId: role.id })) },
      }),
    });

    await interaction.showModal(
      new ModalBuilder()
        .setTitle("Ticket System Setup")
        .setCustomId(`ticket_setup-${channelId}`)
        .addComponents(
          new ActionRowBuilder<TextInputBuilder>().addComponents(
            new TextInputBuilder()
              .setCustomId("ticket_panel_title")
              .setLabel("Ticket Panel Title")
              .setStyle(TextInputStyle.Short)
              .setValue("Ticket System"),
          ),
          new ActionRowBuilder<TextInputBuilder>().addComponents(
            new TextInputBuilder()
              .setCustomId("ticket_panel_description")
              .setLabel("Ticket Panel Description")
              .setStyle(TextInputStyle.Paragraph)
              .setValue("Click the button below to create a ticket"),
          ),
          new ActionRowBuilder<TextInputBuilder>().addComponents(
            new TextInputBuilder()
              .setCustomId("ticket_panel_button_label")
              .setLabel("Ticket Panel Button Label")
              .setStyle(TextInputStyle.Short)
              .setValue("Create Ticket"),
          ),
        ),
    );
  },
} satisfies Command;
