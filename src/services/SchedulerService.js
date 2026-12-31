"use strict";

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const { storeService, CATEGORY_META } = require("./StoreService");
const { getNowParts, formatRecurrenceLabel, occursOnDate, normalizeTimes } = require("../utils/recurrence");

/**
 * SchedulerService
 * Polls every 20 seconds for:
 *  1. Scheduled reminder occurrences matching current date & HH:MM in configured timezone
 *  2. Due snoozes
 *  3. Optional gentle follow-up nudge if a reminder wasn't marked done after followUpMinutes
 */
class SchedulerService {
  constructor() {
    this.client = null;
    this.timer = null;
    this.isTicking = false;
  }

  start(client) {
    this.client = client;
    if (this.timer) clearInterval(this.timer);
    this.tick();
    this.timer = setInterval(() => this.tick(), 20 * 1000);
    console.log("[SCHEDULER] Running (checking every 20s)");
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async tick() {
    if (this.isTicking) return;
    if (!this.client || !this.client.isReady()) return;
    this.isTicking = true;

    try {
      const settings = storeService.getSettings();
      const now = getNowParts(settings.timezone);
      const reminders = storeService.getReminders().filter((r) => r.active !== false);

      // 1. Check exact HH:MM reminders for today
      for (const r of reminders) {
        if (!occursOnDate(r, now.dateStr)) continue;
        const times = normalizeTimes(r);
        for (const time of times) {
          const occKey = `${r.id}__${now.dateStr}__${time}`;
          const existing = storeService.getOccurrenceStatus(occKey);
          if (existing && (existing.status === "done" || existing.status === "skipped")) continue;

          if (time === now.timeStr && !storeService.wasSent(occKey, "main")) {
            storeService.markSent(occKey, "main");
            await this.sendReminderNotification(r, occKey, now.dateStr, time, "main");
          }

          // 2. Check gentle follow-up if enabled
          if (r.followUpMinutes > 0 && storeService.wasSent(occKey, "main") && !storeService.wasSent(occKey, "followup")) {
            const [rh, rm] = time.split(":").map(Number);
            const [nh, nm] = now.timeStr.split(":").map(Number);
            const elapsedMin = nh * 60 + nm - (rh * 60 + rm);
            if (elapsedMin >= r.followUpMinutes && elapsedMin <= r.followUpMinutes + 30) {
              storeService.markSent(occKey, "followup");
              await this.sendReminderNotification(r, occKey, now.dateStr, time, "followup");
            }
          }
        }
      }

      // 3. Check due snoozes
      const dueSnoozes = storeService.popDueSnoozes(now.timestamp);
      for (const snz of dueSnoozes) {
        const r = storeService.getReminderById(snz.reminderId);
        if (!r || r.active === false) continue;
        const existing = storeService.getOccurrenceStatus(snz.occKey);
        if (existing && (existing.status === "done" || existing.status === "skipped")) continue;
        await this.sendReminderNotification(r, snz.occKey, now.dateStr, now.timeStr, "snooze");
      }
    } catch (err) {
      console.error("[SCHEDULER] Tick error:", err.message);
    } finally {
      this.isTicking = false;
    }
  }

  buildMessageText(reminder, kind, settings) {
    const nick = settings.ownerNickname || "van";
    const meta = CATEGORY_META[reminder.category] || CATEGORY_META.other;

    if (settings.tone === "concise") {
      if (kind === "followup") return `تذكير متابعة: **${reminder.title}**`;
      if (kind === "snooze") return `انتهت مدة التأجيل: **${reminder.title}**`;
      return `${meta.emoji} حان وقت: **${reminder.title}**`;
    }

    if (kind === "snooze") {
      return `⏰ يا ${nick}، عدّى وقت التأجيل.. بفكرك تاني بـ **${reminder.title}** 💗`;
    }
    if (kind === "followup") {
      if (reminder.category === "medication") {
        return `🥺 ${nick}.. لسه مخدتيش **${reminder.title}**؟ خديه دلوقتي عشان تبقي كويسة ❤️`;
      }
      return `🔔 ${nick}، تذكير لطيف.. لسه **${reminder.title}** مستنيكي ✨`;
    }

    if (reminder.category === "medication") {
      return `💊 وقت الدواء يا ${nick}! خدي **${reminder.title}** دلوقتي لو سمحتي وقوليلي لما تاخديه 🤍`;
    }
    if (reminder.category === "study") {
      return `📚 يلا يا ${nick}، وقت **${reminder.title}**! هتنجزي جامد النهاردة، أنا واثق فيكي ✨`;
    }
    if (reminder.category === "habit") {
      return `✨ ${nick} حبيبتي، متنساش **${reminder.title}** دلوقتي 🌿`;
    }
    if (reminder.category === "appointment") {
      return `📅 ${nick}، بفكرك بموعد **${reminder.title}** دلوقتي!`;
    }
    return `💌 ${nick}، بفكرك بـ **${reminder.title}** دلوقتي!`;
  }

  buildReminderPayload(reminder, occKey, dateStr, timeStr, kind = "main") {
    const settings = storeService.getSettings();
    const meta = CATEGORY_META[reminder.category] || CATEGORY_META.other;

    const embed = new EmbedBuilder()
      .setColor(meta.color)
      .setTitle(`${meta.emoji} ${reminder.title}`)
      .setDescription(this.buildMessageText(reminder, kind, settings))
      .addFields(
        { name: "التصنيف", value: `${meta.emoji} ${meta.label}`, inline: true },
        { name: "الموعد", value: `\`${dateStr} • ${timeStr}\``, inline: true },
        { name: "التكرار", value: formatRecurrenceLabel(reminder), inline: true }
      )
      .setFooter({ text: `${settings.botName} • مرتبط مباشرة بالداشبورد` })
      .setTimestamp();

    if (reminder.dosage) {
      embed.addFields({ name: "💊 الجرعة", value: reminder.dosage, inline: false });
    }
    if (reminder.subject) {
      const dur = reminder.durationMinutes ? ` (${reminder.durationMinutes} دقيقة)` : "";
      embed.addFields({ name: "📖 المادة", value: `${reminder.subject}${dur}`, inline: false });
    }
    if (reminder.notes) {
      embed.addFields({ name: "📝 ملاحظات", value: reminder.notes, inline: false });
    }

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`rem_done:${occKey}`)
        .setLabel(reminder.category === "medication" ? "خدته ✅" : "تم ✅")
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`rem_snooze:${occKey}`)
        .setLabel("فكرني بعد 15 د ⏰")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId(`rem_skip:${occKey}`)
        .setLabel("تخطي اليوم ⏭️")
        .setStyle(ButtonStyle.Danger)
    );

    return { embeds: [embed], components: [row] };
  }

  async sendReminderNotification(reminder, occKey, dateStr, timeStr, kind = "main") {
    const settings = storeService.getSettings();
    const mode = reminder.deliveryMode && reminder.deliveryMode !== "default"
      ? reminder.deliveryMode
      : settings.defaultDeliveryMode || "dm";

    const payload = this.buildReminderPayload(reminder, occKey, dateStr, timeStr, kind);

    try {
      if (mode === "channel") {
        const chId = reminder.targetChannelId || settings.targetChannelId;
        if (!chId) {
          console.warn("[SCHEDULER] Channel mode selected but no targetChannelId set.");
          return false;
        }
        const channel = await this.client.channels.fetch(chId).catch(() => null);
        if (!channel || !channel.isTextBased()) {
          console.warn(`[SCHEDULER] Channel ${chId} not found or not text-based.`);
          return false;
        }
        const userMention = reminder.targetUserId || settings.targetUserId;
        if (userMention) payload.content = `<@${userMention}>`;
        await channel.send(payload);
        return true;
      } else {
        const userId = reminder.targetUserId || settings.targetUserId;
        if (!userId) {
          console.warn("[SCHEDULER] DM mode selected but no targetUserId set.");
          return false;
        }
        const user = await this.client.users.fetch(userId).catch(() => null);
        if (!user) {
          console.warn(`[SCHEDULER] User ${userId} not found.`);
          return false;
        }
        const sent = await user.send(payload);
        // Log outgoing reminder directly into DM chat history for the admin dashboard
        const rawEmbed = payload.embeds?.[0]?.toJSON?.() || null;
        storeService.pushDmMessage({
          userId: user.id,
          username: user.globalName || user.username,
          tag: user.tag || user.username,
          avatar: user.displayAvatarURL({ dynamic: true }),
          discordMessageId: sent.id,
          content: payload.content || "",
          direction: "out",
          kind: kind === "main" ? "reminder" : kind,
          embed: rawEmbed
            ? {
                title: rawEmbed.title || "",
                description: rawEmbed.description || "",
                color: rawEmbed.color ? `#${rawEmbed.color.toString(16).padStart(6, "0")}` : null,
                fields: (rawEmbed.fields || []).map((f) => ({ name: f.name, value: f.value })),
              }
            : null,
          timestamp: sent.createdTimestamp || Date.now(),
        });
        return true;
      }
    } catch (err) {
      console.error("[SCHEDULER] Failed to send reminder:", err.message);
      return false;
    }
  }
}

const schedulerService = new SchedulerService();
module.exports = schedulerService;
