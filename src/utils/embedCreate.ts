import { APIEmbed, EmbedBuilder, InteractionReplyOptions, MessageFlags } from "discord.js";
import { client } from "../core/client";

export async function createEmbed(
  data: Partial<APIEmbed>,
  ephemeral: boolean = false,
): Promise<InteractionReplyOptions> {
  const embed = new EmbedBuilder();

  if (data.author) embed.setAuthor(data.author);
  if (data.color) embed.setColor(data.color);
  if (data.description) embed.setDescription(data.description);
  if (data.footer) embed.setFooter(data.footer);
  if (data.image) embed.setImage(data.image.url);
  if (data.thumbnail) embed.setThumbnail(data.thumbnail.url);
  if (data.timestamp) embed.setTimestamp();
  if (data.title) embed.setTitle(data.title);

  const response: InteractionReplyOptions = { embeds: [embed] };
  if (ephemeral) response.flags = MessageFlags.Ephemeral;
  return response;
}

export async function createErrorEmbed(
  err: string = "An error occurred during the interaction",
  ephemeral: boolean = false,
): Promise<InteractionReplyOptions> {
  const embed = await createEmbed({
    title: "❌ An error occurred",
    description: `\`\`\`${err}\`\`\``,
    color: 0xff0000,
    footer: {
      text: "Please try again.",
      icon_url: client.user?.displayAvatarURL({ extension: "webp" }),
    },
  });

  const response: InteractionReplyOptions = {
    embeds: embed.embeds,
  };

  if (ephemeral) response.flags = MessageFlags.Ephemeral;
  return response;
}
