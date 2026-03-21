import { Button } from "../../types/interactions";
import { createTicket } from "../../services/ticket";

export default {
  customId: "create_ticket",
  execute: async (interaction) => {
    await createTicket(interaction);
  },
} satisfies Button;
