"use strict";

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const { storeService, CATEGORY_META } = require("../services/StoreService");
const { musicService } = require("../services/MusicService");
const { getNowParts, addDays, DAY_NAMES_AR, formatRecurrenceLabel } = require("../utils/recurrence");

function parseDaysList(raw) {
  if (!raw) return [];
  return raw
    .split(/[,\s]+/)
    .map((x) => parseInt(x.trim(), 10))
    .filter((n) => !Number.isNaN(n) && n >= 0 && n <= 6);
}

function parseTimesList(raw) {
  if (!raw) return ["09:00"];
  const list = raw
    .split(/[,\s]+/)
    .map((t) => t.trim())
    .filter((t) => /^\d{1,2}:\d{2}$/.test(t))
    .map((t) => {
      const [h, m] = t.split(":");
      return `${String(h).padStart(2, "0")}:${m}`;
    });
  return list.length > 0 ? [...new Set(list)].sort() : null;
}

async function handleInteraction(interaction) {
  const settings = storeService.getSettings();
  const allowedIds = new Set(
    (process.env.ADMIN_USER_IDS || "691356951656923207").split(/[,\s]+/).filter(Boolean)
  );
  const targetId = (process.env.DEFAULT_TARGET_USER_ID || settings.targetUserId || "").trim();
  if (targetId) allowedIds.add(targetId);

  if (allowedIds.size > 0 && !allowedIds.has(interaction.user.id)) {
    if (interaction.isRepliable()) {
      return interaction.reply({
        content: "🔒 البوت ده خاص ومخصص للمستخدم المصرح له والأدمن فقط.",
        ephemeral: true,
      }).catch(() => {});
    }
    return;
  }

  if (interaction.isButton()) {
    return handleButton(interaction);
  }
  if (!interaction.isChatInputCommand()) return;

  const { commandName } = interaction;
  const now = getNowParts(settings.timezone);

  try {
    if (commandName === "remind") {
      const sub = interaction.options.getSubcommand();

      if (sub === "add") {
        const title = interaction.options.getString("title");
        const category = interaction.options.getString("category");
        const rawTime = interaction.options.getString("time");
        const times = parseTimesList(rawTime);
        if (!times) {
          return interaction.reply({
            content: "⚠️ صيغة الوقت غير صحيحة. اكتبها مثل `09:00` أو `09:00,21:00`.",
            ephemeral: true,
          });
        }

        const recurrence = interaction.options.getString("recurrence");
        const intervalDays = interaction.options.getInteger("interval_days") || (recurrence === "every_other_day" ? 2 : 1);
        const daysOfWeek = parseDaysList(interaction.options.getString("days"));
        const startDate = interaction.options.getString("date") || now.dateStr;
        const dosage = interaction.options.getString("dosage") || "";
        const notes = interaction.options.getString("notes") || "";
        const delivery = interaction.options.getString("delivery") || "default";
        const followUpMinutes = interaction.options.getInteger("followup") ?? settings.defaultFollowUpMinutes;

        const reminder = storeService.createReminder({
          title,
          category,
          times,
          recurrence,
          intervalDays,
          daysOfWeek,
          startDate,
          dosage,
          notes,
          deliveryMode: delivery,
          targetUserId: interaction.user.id,
          targetChannelId: delivery === "channel" ? interaction.channelId : "",
          followUpMinutes,
        });

        // Auto-save target user ID if empty
        if (!settings.targetUserId) {
          storeService.updateSettings({ targetUserId: interaction.user.id });
        }

        const meta = CATEGORY_META[reminder.category] || CATEGORY_META.other;
        const embed = new EmbedBuilder()
          .setColor(meta.color)
          .setTitle(`✅ تم إضافة التذكير: ${meta.emoji} ${reminder.title}`)
          .setDescription(`سمّع في الداشبورد فوراً وهيوصلك في الموعد المحدد 🤍`)
          .addFields(
            { name: "التكرار", value: formatRecurrenceLabel(reminder), inline: true },
            { name: "المواعيد", value: times.map((t) => `\`${t}\``).join(" • "), inline: true },
            { name: "ID", value: `\`${reminder.id}\``, inline: true }
          )
          .setFooter({ text: settings.botName });

        if (dosage) embed.addFields({ name: "الجرعة", value: dosage, inline: true });
        if (notes) embed.addFields({ name: "ملاحظات", value: notes, inline: false });

        return interaction.reply({ embeds: [embed] });
      }

      if (sub === "list") {
        const list = storeService.getReminders();
        if (list.length === 0) {
          return interaction.reply({ content: "📭 مفيش تذكيرات مسجلة حالياً.", ephemeral: true });
        }
        const lines = list.slice(0, 20).map((r) => {
          const meta = CATEGORY_META[r.category] || CATEGORY_META.other;
          const status = r.active === false ? "⏸️" : "🟢";
          const times = (r.times || []).join(", ");
          return `${status} ${meta.emoji} **${r.title}** — ${r.recurrenceLabel} \`${times}\` (\`${r.id}\`)`;
        });
        const embed = new EmbedBuilder()
          .setColor("#6366f1")
          .setTitle(`📋 كل التذكيرات (${list.length})`)
          .setDescription(lines.join("\n"))
          .setFooter({ text: `${settings.botName} • للحذف استخدم /remind delete <id>` });
        return interaction.reply({ embeds: [embed] });
      }

      if (sub === "delete") {
        const id = interaction.options.getString("id").trim();
        const ok = storeService.deleteReminder(id);
        if (!ok) {
          return interaction.reply({ content: `⚠️ ملقتش تذكير بالـ ID: \`${id}\``, ephemeral: true });
        }
        return interaction.reply({ content: `🗑️ تم حذف التذكير \`${id}\` وتحديث الداشبورد.` });
      }
    }

    if (commandName === "study") {
      const sub = interaction.options.getSubcommand();
      if (sub === "add") {
        const subject = interaction.options.getString("subject");
        const title = interaction.options.getString("title");
        const times = parseTimesList(interaction.options.getString("time"));
        if (!times) {
          return interaction.reply({ content: "⚠️ صيغة الوقت غير صحيحة (مثال: `17:00`).", ephemeral: true });
        }
        const durationMinutes = interaction.options.getInteger("duration");
        const daysOfWeek = parseDaysList(interaction.options.getString("days"));
        const notes = interaction.options.getString("notes") || "";
        const recurrence = daysOfWeek.length > 0 ? "specific_days" : "once";

        const reminder = storeService.createReminder({
          title,
          category: "study",
          subject,
          durationMinutes,
          times,
          recurrence,
          daysOfWeek,
          startDate: now.dateStr,
          notes,
          targetUserId: interaction.user.id,
          followUpMinutes: 10,
        });

        const embed = new EmbedBuilder()
          .setColor("#6366f1")
          .setTitle(`📚 تمت إضافة جلسة مذاكرة: ${subject}`)
          .addFields(
            { name: "العنوان", value: title, inline: true },
            { name: "الوقت والمدة", value: `\`${times[0]}\` • ${durationMinutes} دقيقة`, inline: true },
            { name: "التكرار", value: formatRecurrenceLabel(reminder), inline: true }
          )
          .setFooter({ text: `${settings.botName} • ظهرت في جدول المذاكرة بالداشبورد` });

        return interaction.reply({ embeds: [embed] });
      }
    }

    if (commandName === "schedule") {
      const sub = interaction.options.getSubcommand();
      if (sub === "today") {
        const items = storeService.getCalendarOccurrences(now.dateStr, now.dateStr);
        const stats = storeService.getTodayStats();
        if (items.length === 0) {
          return interaction.reply({ content: `✨ يومك فاضي النهاردة (${now.dateStr})! استريحي 🤍` });
        }
        const lines = items.map((i) => {
          const meta = CATEGORY_META[i.category] || CATEGORY_META.other;
          const badge = i.status === "done" ? "✅" : i.status === "skipped" ? "⏭️" : "⬜";
          return `${badge} \`${i.time}\` ${meta.emoji} **${i.title}**${i.dosage ? ` — *${i.dosage}*` : ""}`;
        });
        const embed = new EmbedBuilder()
          .setColor("#e11d48")
          .setTitle(`📅 جدول اليوم (${DAY_NAMES_AR[now.dayOfWeek]} • ${now.dateStr})`)
          .setDescription(lines.join("\n"))
          .setFooter({ text: `الإنجاز: ${stats.done}/${stats.total} (${stats.completionPercent}%) • التزام الأدوية: ${stats.adherencePercent}%` });
        return interaction.reply({ embeds: [embed] });
      }

      if (sub === "week") {
        const endDate = addDays(now.dateStr, 6);
        const items = storeService.getCalendarOccurrences(now.dateStr, endDate);
        const byDate = {};
        for (const it of items) {
          if (!byDate[it.date]) byDate[it.date] = [];
          byDate[it.date].push(it);
        }
        const fields = [];
        for (let i = 0; i < 7; i++) {
          const d = addDays(now.dateStr, i);
          const dayItems = byDate[d] || [];
          const val = dayItems.length
            ? dayItems
                .slice(0, 8)
                .map((x) => `${(CATEGORY_META[x.category] || CATEGORY_META.other).emoji} \`${x.time}\` ${x.title}`)
                .join("\n")
            : "لا توجد مهام";
          fields.push({ name: `• ${d}`, value: val, inline: false });
        }
        const embed = new EmbedBuilder()
          .setColor("#6366f1")
          .setTitle("🗓️ جدول الأسبوع القادم")
          .addFields(fields)
          .setFooter({ text: settings.botName });
        return interaction.reply({ embeds: [embed] });
      }
    }

    if (commandName === "note") {
      const sub = interaction.options.getSubcommand();
      if (sub === "add") {
        const title = interaction.options.getString("title");
        const content = interaction.options.getString("content");
        const color = interaction.options.getString("color") || "strawberry";
        const note = storeService.createNote({ title, content, color });
        const embed = new EmbedBuilder()
          .setColor("#9B5555")
          .setTitle(`📓 تمت إضافة ملاحظة: ${note.title}`)
          .setDescription(note.content.slice(0, 1000))
          .setFooter({ text: `ID: ${note.id} • ظهرت في النوت بوك بالداشبورد` });
        return interaction.reply({ embeds: [embed] });
      }
      if (sub === "list") {
        const notes = storeService.getNotes();
        if (notes.length === 0) return interaction.reply({ content: "📓 النوت بوك فاضي حالياً.", ephemeral: true });
        const lines = notes.slice(0, 15).map((n) => `${n.pinned ? "📌 " : "• "}**${n.title}** (\`${n.id}\`)\n  ${(n.content || "").slice(0, 70)}`);
        const embed = new EmbedBuilder()
          .setColor("#9B5555")
          .setTitle(`📓 النوت بوك (${notes.length})`)
          .setDescription(lines.join("\n\n"));
        return interaction.reply({ embeds: [embed] });
      }
      if (sub === "delete") {
        const id = interaction.options.getString("id").trim();
        const ok = storeService.deleteNote(id);
        return interaction.reply({ content: ok ? `🗑️ تم حذف الملاحظة \`${id}\`.` : `⚠️ ملقتش ملاحظة بالـ ID: \`${id}\``, ephemeral: !ok });
      }
    }

    if (commandName === "music") {
      const sub = interaction.options.getSubcommand();
      if (!interaction.guild) {
        return interaction.reply({ content: "🎵 أوامر تشغيل الصوت لازم تتعمل جوه السيرفر وإنت في روم صوتي!", ephemeral: true });
      }
      if (sub === "play") {
        const query = interaction.options.getString("query");
        const vc = interaction.member?.voice?.channel;
        if (!vc) {
          return interaction.reply({ content: "⚠️ ادخل روم صوتي الأول عشان أشغّلك الأغنية!", ephemeral: true });
        }
        await interaction.deferReply();
        const song = await musicService.searchSong(query);
        if (!song) {
          return interaction.editReply({ content: "❌ ملقتش الأغنية دي على يوتيوب." });
        }
        song.requester = { id: interaction.user.id, username: interaction.user.username };
        const player = await musicService.getOrCreatePlayer(interaction.guild, vc, interaction.channel);
        if (!player.currentSong && !player.isPlaying) {
          await player.playStream(song);
          return interaction.editReply(player.buildNowPlayingPayload());
        } else {
          const pos = player.enqueue(song);
          return interaction.editReply({ content: `➕ تمت إضافة **${song.title}** في الطابور (الترتيب: #${pos})` });
        }
      }
      const player = musicService.getPlayer(interaction.guild.id);
      if (!player) {
        return interaction.reply({ content: "📭 مفيش أغنية شغالة حالياً.", ephemeral: true });
      }
      if (sub === "pause") {
        const paused = player.togglePause();
        return interaction.reply({ content: paused ? "⏸️ تم الإيقاف المؤقت." : "▶️ تم الاستئناف." });
      }
      if (sub === "skip") {
        const s = player.skip();
        return interaction.reply({ content: s ? `⏭️ تم تخطي **${s.title}**.` : "مفيش أغنية للتخطي." });
      }
      if (sub === "loop") {
        const looping = player.toggleLoop();
        return interaction.reply({ content: looping ? "🔁 تم تفعيل التكرار." : "⏹️ تم إيقاف التكرار." });
      }
      if (sub === "volume") {
        const level = interaction.options.getInteger("level");
        const v = player.setVolume(level);
        return interaction.reply({ content: `🔊 تم ضبط الصوت على **${v}%**.` });
      }
      if (sub === "queue") {
        const cur = player.currentSong ? `▶️ الآن: **${player.currentSong.title}** (\`${player.currentSong.duration}\`)\n\n` : "";
        const q = player.queue.length
          ? player.queue.slice(0, 10).map((s, i) => `${i + 1}. **${s.title}** (\`${s.duration}\`)`).join("\n")
          : "قائمة الانتظار فاضية.";
        return interaction.reply({ embeds: [new EmbedBuilder().setColor("#9B5555").setTitle("📋 قائمة الانتظار").setDescription(cur + q)] });
      }
      if (sub === "stop") {
        player.destroy();
        return interaction.reply({ content: "⏹️ تم إيقاف الموسيقى ومغادرة الروم." });
      }
    }

    if (commandName === "dashboard") {
      const port = process.env.PORT || "3001";
      const dashUrl = (process.env.DASHBOARD_URL || "").trim() || `http://193.122.83.30:${port}`;
      const stats = storeService.getTodayStats();
      const embed = new EmbedBuilder()
        .setColor("#9B5555")
        .setTitle(`💌 ${settings.botName} — Dashboard`)
        .setDescription(`الداشبورد شغالة ومربوطة لحظياً بالبوت:\n🔗 **[افتح الداشبورد](${dashUrl})**\n${dashUrl}`)
        .addFields(
          { name: "مهام اليوم", value: `${stats.done}/${stats.total} مكتمل`, inline: true },
          { name: "الأدوية اليوم", value: `${stats.medsDone}/${stats.medsTotal}`, inline: true },
          { name: "التزام آخر 7 أيام", value: `${stats.adherencePercent}%`, inline: true }
        );
      return interaction.reply({ embeds: [embed] });
    }
  } catch (err) {
    console.error("[BOT] Interaction error:", err);
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp({ content: "❌ حصل خطأ غير متوقع.", ephemeral: true }).catch(() => {});
    } else {
      await interaction.reply({ content: "❌ حصل خطأ غير متوقع.", ephemeral: true }).catch(() => {});
    }
  }
}

async function handleButton(interaction) {
  if (interaction.customId.startsWith("music_")) {
    const player = interaction.guild ? musicService.getPlayer(interaction.guild.id) : null;
    if (!player) {
      return interaction.reply({ content: "📭 مفيش أغنية شغالة حالياً.", ephemeral: true });
    }
    if (interaction.customId === "music_pp") player.togglePause();
    else if (interaction.customId === "music_skip") player.skip();
    else if (interaction.customId === "music_loop") player.toggleLoop();
    else if (interaction.customId === "music_stop") {
      player.destroy();
      return interaction.update({ content: "⏹️ تم إيقاف الموسيقى.", embeds: [], components: [] });
    }
    return interaction.update(player.buildNowPlayingPayload()).catch(() => {});
  }

  const [action, ...rest] = interaction.customId.split(":");
  const occKey = rest.join(":");
  if (!occKey) return;

  if (action === "rem_done") {
    storeService.setOccurrenceStatus(occKey, "done", { by: interaction.user.username });
    if (interaction.message?.id) {
      storeService.updateDmByDiscordId(interaction.message.id, { buttonAction: "done" });
    }
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("done_disabled").setLabel("تم التسجيل ✅").setStyle(ButtonStyle.Success).setDisabled(true)
    );
    return interaction.update({
      content: `✅ شطورة يا **${interaction.user.username}**! اتسجل في الداشبورد 🤍`,
      components: [row],
    });
  }

  if (action === "rem_snooze") {
    const [reminderId] = occKey.split("__");
    storeService.addSnooze({ reminderId, occKey, minutes: 15 });
    if (interaction.message?.id) {
      storeService.updateDmByDiscordId(interaction.message.id, { buttonAction: "snoozed" });
    }
    return interaction.reply({
      content: "⏰ حاضر! هفكرك تاني بعد 15 دقيقة 💗",
      ephemeral: true,
    });
  }

  if (action === "rem_skip") {
    storeService.setOccurrenceStatus(occKey, "skipped", { by: interaction.user.username });
    if (interaction.message?.id) {
      storeService.updateDmByDiscordId(interaction.message.id, { buttonAction: "skipped" });
    }
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("skip_disabled").setLabel("تم التخطي اليوم ⏭️").setStyle(ButtonStyle.Secondary).setDisabled(true)
    );
    return interaction.update({
      content: `⏭️ تمام، تخطينا الموعد ده للنهاردة واتحدث في الداشبورد.`,
      components: [row],
    });
  }
}

module.exports = { handleInteraction };
