"use strict";

require("dotenv").config();
const { Client, GatewayIntentBits, Partials, REST, Routes, ActivityType } = require("discord.js");
const commands = require("./bot/commands");
const { handleInteraction } = require("./bot/interactions");
const schedulerService = require("./services/SchedulerService");
const dashboardServer = require("./services/DashboardServer");
const { storeService } = require("./services/StoreService");

const token = process.env.BOT_TOKEN?.trim();

async function registerCommandsOnBoot(client) {
  const clientId = process.env.DISCORD_CLIENT_ID?.trim() || client.user.id;
  const guildId = process.env.DISCORD_GUILD_ID?.trim();
  if (!clientId || !token) return;

  const rest = new REST({ version: "10" }).setToken(token);
  try {
    if (guildId) {
      await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
      console.log(`[BOT] Registered ${commands.length} slash commands to guild ${guildId}`);
    } else {
      await rest.put(Routes.applicationCommands(clientId), { body: commands });
      console.log(`[BOT] Registered ${commands.length} global slash commands`);
    }
  } catch (err) {
    console.warn("[BOT] Could not auto-register commands:", err.message);
  }
}

function createDiscordClient(includePresence = true) {
  const intents = [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.DirectMessageReactions,
    GatewayIntentBits.MessageContent,
  ];
  if (includePresence) {
    intents.push(GatewayIntentBits.GuildPresences);
  }
  const client = new Client({
    intents,
    partials: [Partials.Channel, Partials.Message, Partials.Reaction, Partials.User],
  });

  client.once("ready", async () => {
    const settings = storeService.getSettings();
    console.log(`[BOT] Logged in as ${client.user.tag} (${settings.botName})${includePresence ? " [Presence ON]" : " [Presence OFF]"}`);
    client.user.setPresence({
      activities: [{ name: `${settings.ownerNickname}'s meds & study 💊📚`, type: ActivityType.Watching }],
      status: "online",
    });

    await registerCommandsOnBoot(client);
    schedulerService.start(client);

    dashboardServer.client = client;
    if (dashboardServer.io) {
      dashboardServer.io.emit("sync", {
        event: "bot_ready",
        bot: dashboardServer.getBotStatus(),
      });
    }
  });

  client.on("presenceUpdate", (_oldP, newP) => {
    if (!newP || !newP.userId || !dashboardServer.io) return;
    dashboardServer.io.emit("sync", {
      event: "presence_updated",
      userId: newP.userId,
      presence: dashboardServer.getUserPresence(newP.userId),
    });
  });

  client.on("interactionCreate", (interaction) => handleInteraction(interaction));

  function extractAttachments(msg) {
    if (!msg.attachments?.size) return [];
    return [...msg.attachments.values()].map((a) => ({
      url: a.url,
      name: a.name || "file",
      contentType: a.contentType || "",
    }));
  }

  function extractEmbed(msg) {
    const e = msg.embeds?.[0];
    if (!e) return null;
    return {
      title: e.title || "",
      description: e.description || "",
      color: e.color ? `#${e.color.toString(16).padStart(6, "0")}` : null,
      fields: (e.fields || []).map((f) => ({ name: f.name, value: f.value })),
    };
  }

  function formatLiveChannelMessage(msg) {
    return {
      discordMessageId: msg.id,
      channelId: msg.channelId,
      guildId: msg.guildId,
      author: msg.member?.displayName || msg.author?.globalName || msg.author?.username || "User",
      avatar: msg.author?.displayAvatarURL({ dynamic: true }) || null,
      direction: msg.author?.id === client.user?.id ? "out" : "in",
      content: msg.content || "",
      attachments: extractAttachments(msg),
      embed: extractEmbed(msg),
      reactions: msg.reactions?.cache?.size
        ? [...msg.reactions.cache.values()].map((r) => ({ emoji: r.emoji.name || "👍", count: r.count || 1 }))
        : [],
      timestamp: msg.createdTimestamp || Date.now(),
      editedAt: msg.editedTimestamp || null,
      deleted: false,
    };
  }

  client.on("messageCreate", (message) => {
    if (message.guild) {
      if (dashboardServer.io) {
        dashboardServer.io.emit("sync", {
          event: "channel_new",
          channelId: message.channelId,
          message: formatLiveChannelMessage(message),
        });
      }
      return;
    }
    if (message.author?.bot) return;
    const attachments = extractAttachments(message);
    const embed = extractEmbed(message);
    const content = (message.content || "").trim();
    if (!content && attachments.length === 0 && !embed) return;
    storeService.pushDmMessage({
      userId: message.author.id,
      username: message.author.globalName || message.author.username,
      tag: message.author.tag || message.author.username,
      avatar: message.author.displayAvatarURL({ dynamic: true }),
      discordMessageId: message.id,
      content,
      direction: "in",
      kind: embed ? "reminder" : "text",
      embed,
      attachments,
      timestamp: message.createdTimestamp || Date.now(),
    });
  });

  client.on("messageUpdate", async (_oldMsg, newMsg) => {
    try {
      const msg = newMsg.partial ? await newMsg.fetch().catch(() => null) : newMsg;
      if (!msg) return;
      if (msg.guild) {
        if (dashboardServer.io) {
          dashboardServer.io.emit("sync", {
            event: "channel_updated",
            channelId: msg.channelId,
            discordMessageId: msg.id,
            patch: { content: msg.content || "", attachments: extractAttachments(msg), editedAt: Date.now() },
          });
        }
        return;
      }
      storeService.updateDmByDiscordId(msg.id, {
        content: msg.content || "",
        attachments: extractAttachments(msg),
        editedAt: Date.now(),
      });
    } catch (_) {}
  });

  client.on("messageDelete", (msg) => {
    if (!msg) return;
    if (msg.guild) {
      if (dashboardServer.io) {
        dashboardServer.io.emit("sync", {
          event: "channel_updated",
          channelId: msg.channelId,
          discordMessageId: msg.id,
          patch: { deleted: true },
        });
      }
      return;
    }
    storeService.updateDmByDiscordId(msg.id, { deleted: true });
  });

  async function handleDmReaction(reaction, user, delta) {
    try {
      if (user?.bot) return;
      const rx = reaction.partial ? await reaction.fetch().catch(() => null) : reaction;
      if (!rx) return;
      const msg = rx.message?.partial ? await rx.message.fetch().catch(() => null) : rx.message;
      if (!msg) return;
      const emoji = rx.emoji.id
        ? `<${rx.emoji.animated ? "a" : ""}:${rx.emoji.name}:${rx.emoji.id}>`
        : rx.emoji.name;
      const displayEmoji = rx.emoji.name || emoji;
      // Rebuild exact reaction counts from Discord
      const reactions = [...msg.reactions.cache.values()].map((r) => ({
        emoji: r.emoji.name || "👍",
        count: r.count || 1,
      }));
      if (msg.guild) {
        if (dashboardServer.io) {
          dashboardServer.io.emit("sync", {
            event: "channel_updated",
            channelId: msg.channelId,
            discordMessageId: msg.id,
            patch: { reactions },
          });
        }
        return;
      }
      const updated = storeService.updateDmByDiscordId(msg.id, { reactions });
      if (!updated) {
        storeService.updateDmReaction(user?.id, msg.id, displayEmoji, delta);
      }
    } catch (_) {}
  }

  client.on("messageReactionAdd", (reaction, user) => handleDmReaction(reaction, user, 1));
  client.on("messageReactionRemove", (reaction, user) => handleDmReaction(reaction, user, -1));

  return client;
}

if (token) {
  const client = createDiscordClient(true);
  client.login(token).catch((err) => {
    if (String(err.message || "").includes("disallowed intents")) {
      console.warn("[BOT] GuildPresences intent not enabled in Developer Portal — falling back without live presence.");
      console.warn("[BOT] Enable PRESENCE INTENT in Discord Developer Portal -> Bot to see live online/idle/dnd dots!");
      const fallbackClient = createDiscordClient(false);
      dashboardServer.client = fallbackClient;
      fallbackClient.login(token).catch((e2) => {
        console.error("[BOT] Fallback login failed:", e2.message);
      });
    } else {
      console.error("[BOT] Login failed:", err.message);
      console.log("[DASHBOARD] Continuing in standalone preview mode.");
    }
  });

  dashboardServer.start(client);
} else {
  console.log("[BOT] No BOT_TOKEN found in .env — running dashboard in standalone preview mode.");
  console.log("[BOT] Copy .env.example to .env and add BOT_TOKEN to connect to Discord.");
  dashboardServer.start(null);
}
