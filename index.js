require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require("discord.js");
const fs = require("fs");
const config = require("./config.json");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.commands = new Collection();

// Load commands
for (const folder of fs.readdirSync("./commands")) {
    const files = fs.readdirSync(`./commands/${folder}`).filter(f => f.endsWith(".js"));
    for (const file of files) {
        const command = require(`./commands/${folder}/${file}`);
        client.commands.set(command.name, command);
    }
}

// Load security handlers
require("./handlers/antispam")(client);
require("./handlers/antiraid")(client);

client.on("messageCreate", async(message) => {
    if (!message.content.startsWith(config.prefix) || message.author.bot) return;

    const args = message.content.slice(config.prefix.length).trim().split(/ +/);
    const cmdName = args.shift().toLowerCase();
    const cmd = client.commands.get(cmdName);
    if (!cmd) return;

    try {
        cmd.execute(message, args, client, config);
    } catch (err) {
        console.error(err);
        message.reply("❌ Error executing command");
    }
});

client.once("ready", () => {
    console.log(`✅ Logged in as ${client.user.tag}`);

});

client.login(process.env.TOKEN);
// Use ENV TOKEN