import logger from "../utils/logger";
import { client } from "./client";

export async function shutdown() {
  try {
    await client.destroy();
    logger.info("Client successfully destroyed");
  } catch (err) {
    logger.error("Bot shutdown error: " + err);
  }
}
