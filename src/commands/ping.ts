import { SlashCommandBuilder } from "discord.js";
import ms from "ms";
import { Command } from "../types/interactions";
import { createEmbed } from "../utils/embedCreate";

export default {
  data: new SlashCommandBuilder().setName("ping").setDescription("Show bot ping"),
  execute: async (interaction) => {
    const ping = interaction.client.ws.ping + "ms\n";
    const uptime = ms(interaction.client.uptime);

    const embed = await createEmbed({
      title: "Ping",
      description: "**Ping:** " + ping + "**Uptime:** " + uptime,
      thumbnail: {
        url: interaction.client.user.displayAvatarURL({ extension: "webp" }),
      },
      footer: {
        text: "Made by P4ciuf",
      },
    });

    await interaction.reply(embed);
  },
} satisfies Command;
