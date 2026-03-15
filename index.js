const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionsBitField
} = require("discord.js");

const TOKEN = "INSERISCI_IL_TUO_TOKEN";
const PREFIX = "!";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once("ready", () => {
  console.log(`🤖 Online come ${client.user.tag}`);
});


// =========================
// 👋 BENVENUTO
// =========================

client.on("guildMemberAdd", async (member) => {
  const channel = member.guild.systemChannel;
  if (!channel) return;

  const embed = new EmbedBuilder()
    .setColor("Green")
    .setTitle("🎉 Benvenuto!")
    .setDescription(`Ciao ${member}, benvenuto nella community!`)
    .setThumbnail(member.user.displayAvatarURL())
    .setFooter({ text: "Divertiti!" });

  channel.send({ embeds: [embed] });

  // 🔰 Ruolo automatico (opzionale)
  const role = member.guild.roles.cache.find(r => r.name === "Member");
  if (role) member.roles.add(role).catch(() => {});
});


// =========================
// 🎫 SISTEMA TICKET (BUTTON)
// =========================

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  // 📌 Pannello ticket
  if (message.content === PREFIX + "ticketpanel") {

    const embed = new EmbedBuilder()
      .setColor("Blue")
      .setTitle("🎫 Sistema Ticket")
      .setDescription("Clicca il bottone qui sotto per aprire un ticket.");

    const button = new ButtonBuilder()
      .setCustomId("create_ticket")
      .setLabel("Apri Ticket")
      .setStyle(ButtonStyle.Success);

    const row = new ActionRowBuilder().addComponents(button);

    message.channel.send({ embeds: [embed], components: [row] });
  }

  // ⚡ Comando ping
  if (message.content === PREFIX + "ping") {
    message.reply("🏓 Pong!");
  }

  // 📊 Info server
  if (message.content === PREFIX + "server") {
    const embed = new EmbedBuilder()
      .setColor("Purple")
      .setTitle("📊 Info Server")
      .addFields(
        { name: "👥 Membri", value: `${message.guild.memberCount}`, inline: true },
        { name: "🆔 ID", value: `${message.guild.id}`, inline: true }
      );

    message.channel.send({ embeds: [embed] });
  }
});


// =========================
// INTERAZIONE BOTTONI
// =========================

client.on("interactionCreate", async (interaction) => {

  // 🎫 CREA TICKET
  if (interaction.isButton() && interaction.customId === "create_ticket") {

    const existing = interaction.guild.channels.cache.find(
      c => c.name === `ticket-${interaction.user.id}`
    );

    if (existing)
      return interaction.reply({ content: "Hai già un ticket aperto!", ephemeral: true });

    const channel = await interaction.guild.channels.create({
      name: `ticket-${interaction.user.id}`,
      type: 0,
      permissionOverwrites: [
        {
          id: interaction.guild.id,
          deny: [PermissionsBitField.Flags.ViewChannel]
        },
        {
          id: interaction.user.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.ReadMessageHistory
          ]
        }
      ]
    });

    const closeButton = new ButtonBuilder()
      .setCustomId("close_ticket")
      .setLabel("Chiudi Ticket")
      .setStyle(ButtonStyle.Danger);

    const row = new ActionRowBuilder().addComponents(closeButton);

    channel.send({
      content: `${interaction.user}`,
      components: [row]
    });

    interaction.reply({ content: "🎫 Ticket creato!", ephemeral: true });
  }

  // ❌ CHIUDI TICKET
  if (interaction.isButton() && interaction.customId === "close_ticket") {

    if (!interaction.channel.name.startsWith("ticket-"))
      return interaction.reply({ content: "Non è un ticket!", ephemeral: true });

    await interaction.reply("⏳ Chiusura ticket...");
    setTimeout(() => {
      interaction.channel.delete().catch(() => {});
    }, 2000);
  }

});

client.login(TOKEN);
