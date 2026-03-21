import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  GuildBasedChannel,
  Interaction,
  PermissionsBitField,
  EmbedBuilder,
  Guild,
} from "discord.js";
import logger from "../utils/logger";
import { createTranscript } from "discord-transcript-v2";
import { Prisma } from "@prisma/client";
import { getConfigRepository, upsertTicketConfigRepository } from "../repository/ticketConfig";

export async function createTicket(interaction: Interaction): Promise<void> {
  try {
    if (!interaction.isRepliable()) {
      logger.error("Error closing ticket: Interaction is not repliable");
      return;
    }

    if (!interaction.guild) {
      logger.error("Error creating ticket: Interaction is not in a guild");
      return;
    }

    const ticketConfig = await getConfigRepository(interaction.guild.id);
    if (!ticketConfig) {
      logger.error("Error creating ticket: Ticket config not found");
      return;
    }

    let category: GuildBasedChannel | null = null;
    if (ticketConfig.categoryId) {
      category = await interaction.guild.channels.fetch(ticketConfig.categoryId);

      if (!category) {
        logger.error("Error creating ticket: Ticket category not found");
        return;
      }

      if (category.type !== ChannelType.GuildCategory) {
        logger.error("Error creating ticket: Ticket category is not a category");
        return;
      }
    }

    const channel = await interaction.guild.channels.create({
      name: `ticket-${interaction.user.username}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        {
          id: interaction.user.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.ReadMessageHistory,
          ],
        },
        {
          id: interaction.guild.id,
          deny: [PermissionsBitField.Flags.ViewChannel],
        },
        ...ticketConfig.ticketSupportRoles.map((role) => ({
          id: role.roleId,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.ReadMessageHistory,
          ],
        })),
      ],
      ...(category && { parent: category }),
    });

    await channel.send({
      embeds: [
        new EmbedBuilder()
          .setTitle("Ticket Created")
          .setDescription(`Ticket created by ${interaction.user.username}`)
          .setFooter({
            text: "Made by P4ciuf",
          }),
      ],
      components: [
        new ActionRowBuilder<ButtonBuilder>().addComponents(
          new ButtonBuilder()
            .setCustomId("close_ticket")
            .setLabel("Close")
            .setStyle(ButtonStyle.Danger),
        ),
      ],
    });

    const interactionResponse = { content: `Ticket created in ${channel}`, flags: 64 };

    if (interaction.isRepliable()) {
      if (interaction.deferred) {
        await interaction.followUp(interactionResponse);
      } else {
        await interaction.reply(interactionResponse);
      }
    }
  } catch (error) {
    logger.error("Error creating ticket:", error);
  }
}

export async function closeTicket(interaction: Interaction): Promise<void> {
  try {
    if (!interaction.isRepliable()) {
      logger.error("Error closing ticket: Interaction is not repliable");
      return;
    }

    if (!interaction.guild) {
      logger.error("Error closing ticket: Interaction is not in a guild");
      return;
    }

    const channel = interaction.channel;
    if (!channel) {
      logger.error("Error closing ticket: Channel not found");
      return;
    }

    const ticketConfig = await getConfigRepository(interaction.guild.id);
    if (!ticketConfig) {
      logger.error("Error closing ticket: Ticket config not found");
      return;
    }

    if (ticketConfig.transcriptChannelId) {
      const transcript = await createTranscript(channel);

      const transcriptChannel = await interaction.guild.channels.fetch(
        ticketConfig.transcriptChannelId,
      );
      if (!transcriptChannel) {
        logger.error("Error closing ticket: Transcript channel not found");
        return;
      }

      if (!transcriptChannel.isTextBased()) {
        logger.error("Error closing ticket: Transcript channel is not a text channel");
        return;
      }

      await transcriptChannel.send({
        embeds: [
          new EmbedBuilder()
            .setTitle("Ticket Transcript")
            .setDescription(`Ticket closed by ${interaction.user.username}`)
            .setFooter({
              text: "Made by P4ciuf",
            }),
        ],
        files: [transcript],
      });
    }

    await channel.delete();
  } catch (error) {
    logger.error("Error closing ticket:", error);
  }
}

export async function upsertTicketConfig(guild: Guild, data: Prisma.TicketConfigCreateInput) {
  try {
    await upsertTicketConfigRepository(guild, data);
  } catch (error) {
    logger.error("Error upserting ticket config:", error);
  }
}
