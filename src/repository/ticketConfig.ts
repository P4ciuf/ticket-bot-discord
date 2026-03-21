import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { Guild } from "discord.js";

export async function upsertTicketConfigRepository(
  guild: Guild,
  data: Prisma.TicketConfigUpdateInput,
): Promise<void> {
  await prisma.ticketConfig.upsert({
    where: { guildId: guild.id },
    update: data,
    create: {
      guildId: guild.id,
    },
  });
}

export async function getConfigRepository(guildId: string): Promise<Prisma.TicketConfigGetPayload<{
  select: { transcriptChannelId: true; categoryId: true; ticketSupportRoles: true };
}> | null> {
  return prisma.ticketConfig.findFirst({
    where: { guildId },
    select: { transcriptChannelId: true, categoryId: true, ticketSupportRoles: true },
  });
}
