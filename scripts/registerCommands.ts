import { REST, Routes } from "discord.js";
import { readdirSync } from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

dotenv.config({ path: [".env", ".env.local"] });

const commands = [];

const foldersPath = path.join(__dirname, "..", "src", "commands");

const token = process.env.TOKEN
const clientId = process.env.CLIENT_ID
if (!token || !clientId) {
  console.error("TOKEN or CLIENT_ID not found");
  process.exit(1);
}

const commandFiles = readdirSync(foldersPath).filter((file: string) =>
  file.endsWith(".ts") || file.endsWith(".js"),
);

for (const file of commandFiles) {
  const filePath = path.join(foldersPath, file);
  const command = require(filePath).default;

  if (command?.data && command?.execute) {
    commands.push(command.data.toJSON());
  } else {
    console.log(
      `[WARNING] The command at ${filePath} is missing "data" or "execute".`,
    );
  }
}

const rest = new REST().setToken(token);

(async () => {
  try {
    console.log(
      `Started refreshing ${commands.length} application (/) commands.`,
    );

    const data = await rest.put(
      Routes.applicationCommands(clientId),
      { body: commands },
    );

    console.log(
      `Successfully reloaded ${(data as any).length} application (/) commands.`,
    );
  } catch (error) {
    console.error(error);
  }
})();
