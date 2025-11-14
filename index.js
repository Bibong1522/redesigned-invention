const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder,
  Events,
  REST,
  Routes,
  SlashCommandBuilder,
} = require('discord.js');

const dotenv = require('dotenv');
dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel],
});

const TOKEN = process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;

// Your verification URL
const VERIFY_URL = "https://ro-verify-heavengalaxyarts.netlify.app/";

// =============================
// Register Slash Commands
// =============================
const commands = [
  new SlashCommandBuilder()
    .setName('verify')
    .setDescription('Send the RoVer verification message in the server'),
  new SlashCommandBuilder()
    .setName('sendverify')
    .setDescription('DM the RoVer verification message to all members'),
].map(cmd => cmd.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
  try {
    console.log('Registering slash commands...');
    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
    console.log('✅ Slash commands registered successfully.');
  } catch (error) {
    console.error('Error registering commands:', error);
  }
})();

// =============================
// Bot Ready
// =============================
client.once(Events.ClientReady, () => {
  console.log(`✅ ${client.user.tag} is online and ready!`);
});

// =============================
// Slash Command Handler
// =============================
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  // ----- /verify -----
  if (interaction.commandName === 'verify') {
    const embed = new EmbedBuilder()
      .setTitle(`RoVer Verification`)
      .setDescription(
        `This server uses a Roblox verification system.\n` +
        `In order to unlock all the features of this server, you'll need to verify your Roblox account with your Discord account!\n\n` +
        `Click the button below to begin.`
      )
      .setColor(0x5865F2);

    const verifyButton = new ButtonBuilder()
      .setLabel('Update my roles')
      .setStyle(ButtonStyle.Link)
      .setURL(VERIFY_URL);

    const row = new ActionRowBuilder().addComponents(verifyButton);

    await interaction.reply({ embeds: [embed], components: [row] });
  }

  // ----- /sendverify -----
  if (interaction.commandName === 'sendverify') {
    await interaction.reply({
      content: '📩 Sending verification messages to all members...',
      ephemeral: true,
    });

    const guild = interaction.guild;
    if (!guild) return;

    const members = await guild.members.fetch();

    for (const [id, member] of members) {
      if (member.user.bot) continue;

      try {
        const dmEmbed = new EmbedBuilder()
          .setTitle(`RoVer Verification`)
          .setDescription(
            `This server uses a Roblox verification system.\n` +
            `To unlock all features, please verify your Roblox account.\n\n` +
            `Click the button below to begin.`
          )
          .setColor(0x5865F2);

        const verifyButton = new ButtonBuilder()
          .setLabel('Update my roles')
          .setStyle(ButtonStyle.Link)
          .setURL(VERIFY_URL);

        const row = new ActionRowBuilder().addComponents(verifyButton);

        await member.send({ embeds: [dmEmbed], components: [row] });
      } catch (err) {
        console.log(`❌ Could not DM ${member.user.tag}`);
      }
    }

    await interaction.followUp({
      content: '✅ Verification DMs have been sent to all members!',
      ephemeral: true,
    });
  }
});

// =============================
// Auto DM When New Member Joins
// =============================
client.on(Events.GuildMemberAdd, async member => {
  if (member.user.bot) return;

  try {
    const dmEmbed = new EmbedBuilder()
      .setTitle(`RoVer Verification`)
      .setDescription(
        `This server uses a Roblox verification system.\n` +
        `To access the rest of the server, please verify your Roblox account.\n\n` +
        `Click the button below to begin.`
      )
      .setColor(0x5865F2);

    const verifyButton = new ButtonBuilder()
      .setLabel('Update my roles')
      .setStyle(ButtonStyle.Link)
      .setURL(VERIFY_URL);

    const row = new ActionRowBuilder().addComponents(verifyButton);

    await member.send({ embeds: [dmEmbed], components: [row] });
    console.log(`📩 Sent auto DM to ${member.user.tag}`);
  } catch (err) {
    console.log(`⚠️ Could not DM ${member.user.tag}. DMs may be disabled.`);
  }
});

// =============================
// Login
// =============================
client.login(TOKEN);