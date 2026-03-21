import { Button } from "../../types/interactions";
import { closeTicket } from "../../services/ticket";

export default {
  customId: "close_ticket",
  execute: async (interaction) => {
    await closeTicket(interaction);
  },
} satisfies Button;
