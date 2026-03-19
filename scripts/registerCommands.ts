import { REST, Routes } from "discord.js";
import { readdirSync } from "node:fs";
import path from "node:path";

const commands = [];

const foldersPath = path.join(__dirname, "..", "src", "commands");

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

const rest = new REST().setToken(process.env.TOKEN as string);

(async () => {
  try {
    console.log(
      `Started refreshing ${commands.length} application (/) commands.`,
    );

    const data = await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID as string),
      { body: commands },
    );

    console.log(
      `Successfully reloaded ${(data as any).length} application (/) commands.`,
    );
  } catch (error) {
    console.error(error);
  }
})();
