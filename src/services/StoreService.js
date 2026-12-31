"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { getNowParts, addDays, expandOccurrencesForRange, formatRecurrenceLabel } = require("../utils/recurrence");

const DATA_DIR = path.join(__dirname, "../../data");
const STORE_FILE = path.join(DATA_DIR, "store.json");

const CATEGORY_META = {
  medication: { label: "دواء", emoji: "💊", color: "#e11d48" },
  study: { label: "مذاكرة", emoji: "📚", color: "#6366f1" },
  habit: { label: "عادة يومية", emoji: "✨", color: "#059669" },
  appointment: { label: "موعد", emoji: "📅", color: "#d97706" },
  other: { label: "تذكير", emoji: "📌", color: "#64748b" },
};

function createDefaultSettings() {
  return {
    botName: "PulseSchedule",
    ownerNickname: "van",
    timezone: process.env.TIMEZONE || "Africa/Cairo",
    defaultDeliveryMode: process.env.DEFAULT_CHANNEL_ID ? "channel" : "dm", // dm | channel
    targetUserId: process.env.DEFAULT_TARGET_USER_ID || "",
    targetChannelId: process.env.DEFAULT_CHANNEL_ID || "",
    tone: "caring", // caring | friendly | concise
    defaultFollowUpMinutes: 15,
  };
}

function buildSeedReminders(today) {
  return [
    {
      id: "med-vit-d",
      title: "فيتامين D3",
      category: "medication",
      dosage: "حبة واحدة بعد الغداء",
      notes: "مهم يتاخد مع أكل فيه دهون صحية",
      recurrence: "daily",
      times: ["14:00"],
      startDate: addDays(today, -5),
      endDate: null,
      daysOfWeek: [],
      intervalDays: 1,
      active: true,
      deliveryMode: "default",
      followUpMinutes: 15,
      createdAt: Date.now() - 86400000 * 5,
      isSample: true,
    },
    {
      id: "med-iron",
      title: "كبسولة حديد",
      category: "medication",
      dosage: "كبسولة يوم ويوم مع عصير برتقال",
      notes: "بلاش شاي أو قهوة قبلها أو بعدها بساعة",
      recurrence: "every_other_day",
      times: ["10:00"],
      startDate: today,
      endDate: null,
      daysOfWeek: [],
      intervalDays: 2,
      active: true,
      deliveryMode: "default",
      followUpMinutes: 20,
      createdAt: Date.now() - 86400000 * 4,
      isSample: true,
    },
    {
      id: "med-weekly",
      title: "جرعة الفيتامين الأسبوعية",
      category: "medication",
      dosage: "قرص واحد كل يوم جمعة",
      notes: "مرة واحدة في الأسبوع",
      recurrence: "weekly",
      times: ["11:00"],
      startDate: today,
      daysOfWeek: [5], // Friday
      endDate: null,
      intervalDays: 7,
      active: true,
      deliveryMode: "default",
      followUpMinutes: 30,
      createdAt: Date.now() - 86400000 * 3,
      isSample: true,
    },
    {
      id: "study-math",
      title: "مذاكرة رياضيات / حل شيت",
      category: "study",
      subject: "الرياضيات",
      durationMinutes: 90,
      notes: "مراجعة الدرس وحل 10 مسائل من الامتحانات السابقة",
      recurrence: "specific_days",
      daysOfWeek: [0, 2, 4], // Sun, Tue, Thu
      times: ["17:00"],
      startDate: addDays(today, -7),
      endDate: null,
      active: true,
      deliveryMode: "default",
      followUpMinutes: 10,
      createdAt: Date.now() - 86400000 * 7,
      isSample: true,
    },
    {
      id: "study-english",
      title: "مراجعة إنجليزي وكلمات جديدة",
      category: "study",
      subject: "اللغة الإنجليزية",
      durationMinutes: 45,
      notes: "20 كلمة جديدة + 15 دقيقة قراءة",
      recurrence: "specific_days",
      daysOfWeek: [1, 3, 6], // Mon, Wed, Sat
      times: ["19:00"],
      startDate: addDays(today, -7),
      endDate: null,
      active: true,
      deliveryMode: "default",
      followUpMinutes: 10,
      createdAt: Date.now() - 86400000 * 6,
      isSample: true,
    },
    {
      id: "habit-water",
      title: "شرب مياه",
      category: "habit",
      notes: "كوباية مياه كاملة عشان متتعبيش",
      recurrence: "daily",
      times: ["12:00", "20:00"],
      startDate: today,
      endDate: null,
      active: true,
      deliveryMode: "default",
      followUpMinutes: 0,
      createdAt: Date.now() - 86400000 * 2,
      isSample: true,
    },
  ];
}

class StoreService {
  constructor() {
    this.data = {
      settings: createDefaultSettings(),
      reminders: [],
      completions: {}, // occKey -> { status: "done"|"skipped", timestamp, note, by }
      sentLogs: {}, // occKey -> timestamp
      snoozes: [], // { id, reminderId, occKey, triggerAt, message }
      dms: {}, // userId -> { userId, username, tag, avatar, lastTimestamp, messages: [] }
      notes: [], // [{ id, title, content, color, pinned, createdAt, updatedAt }]
    };
    this.listeners = new Set();
    this.load();
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emitChange(event = "store_updated", payload = null) {
    for (const fn of this.listeners) {
      try {
        fn(event, payload);
      } catch (_) {}
    }
  }

  load() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(STORE_FILE)) {
        const raw = JSON.parse(fs.readFileSync(STORE_FILE, "utf8"));
        this.data = {
          settings: { ...createDefaultSettings(), ...(raw.settings || {}) },
          reminders: Array.isArray(raw.reminders) ? raw.reminders : [],
          completions: raw.completions || {},
          sentLogs: raw.sentLogs || {},
          snoozes: Array.isArray(raw.snoozes) ? raw.snoozes : [],
          dms: raw.dms && typeof raw.dms === "object" ? raw.dms : {},
          notes: Array.isArray(raw.notes) ? raw.notes : [],
        };
      } else {
        const now = getNowParts(this.data.settings.timezone);
        this.data.reminders = buildSeedReminders(now.dateStr);
        this.save();
      }
    } catch (err) {
      console.error("[STORE] Failed to load store:", err.message);
      const now = getNowParts(this.data.settings.timezone);
      this.data.reminders = buildSeedReminders(now.dateStr);
    }
  }

  save() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tmp = `${STORE_FILE}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2), "utf8");
      fs.renameSync(tmp, STORE_FILE);
    } catch (err) {
      console.error("[STORE] Failed to save store:", err.message);
    }
  }

  getSettings() {
    return { ...this.data.settings };
  }

  updateSettings(patch) {
    this.data.settings = {
      ...this.data.settings,
      ...patch,
    };
    this.save();
    this.emitChange("settings_updated", this.getSettings());
    return this.getSettings();
  }

  getReminders() {
    return this.data.reminders.map((r) => ({
      ...r,
      recurrenceLabel: formatRecurrenceLabel(r),
    }));
  }

  getReminderById(id) {
    return this.data.reminders.find((r) => r.id === id) || null;
  }

  createReminder(input) {
    const now = getNowParts(this.data.settings.timezone);
    const id = input.id || `rem-${crypto.randomBytes(4).toString("hex")}`;
    const times = Array.isArray(input.times) && input.times.length > 0
      ? [...new Set(input.times.map((t) => String(t).trim()).filter((t) => /^\d{2}:\d{2}$/.test(t)))].sort()
      : input.time && /^\d{2}:\d{2}$/.test(input.time)
        ? [input.time]
        : ["09:00"];

    const reminder = {
      id,
      title: String(input.title || "تذكير جديد").trim(),
      category: CATEGORY_META[input.category] ? input.category : "other",
      dosage: String(input.dosage || "").trim(),
      subject: String(input.subject || "").trim(),
      durationMinutes: input.durationMinutes ? parseInt(input.durationMinutes, 10) || null : null,
      notes: String(input.notes || "").trim(),
      recurrence: input.recurrence || "daily",
      intervalDays: Math.max(1, parseInt(input.intervalDays, 10) || 1),
      daysOfWeek: Array.isArray(input.daysOfWeek)
        ? input.daysOfWeek.map((d) => Number(d)).filter((d) => d >= 0 && d <= 6)
        : [],
      monthDay: input.monthDay ? Math.min(31, Math.max(1, parseInt(input.monthDay, 10))) : null,
      times,
      startDate: input.startDate || now.dateStr,
      endDate: input.endDate || null,
      deliveryMode: input.deliveryMode || "default", // default | dm | channel
      targetUserId: input.targetUserId ? String(input.targetUserId).trim() : "",
      targetChannelId: input.targetChannelId ? String(input.targetChannelId).trim() : "",
      followUpMinutes: Math.max(0, parseInt(input.followUpMinutes, 10) || 0),
      active: input.active !== false,
      createdAt: Date.now(),
      isSample: false,
    };

    this.data.reminders.unshift(reminder);
    this.save();
    this.emitChange("reminders_updated", { action: "create", reminder });
    return { ...reminder, recurrenceLabel: formatRecurrenceLabel(reminder) };
  }

  updateReminder(id, patch) {
    const idx = this.data.reminders.findIndex((r) => r.id === id);
    if (idx === -1) return null;

    const current = this.data.reminders[idx];
    const next = { ...current };

    if (patch.title !== undefined) next.title = String(patch.title).trim();
    if (patch.category !== undefined && CATEGORY_META[patch.category]) next.category = patch.category;
    if (patch.dosage !== undefined) next.dosage = String(patch.dosage).trim();
    if (patch.subject !== undefined) next.subject = String(patch.subject).trim();
    if (patch.durationMinutes !== undefined) next.durationMinutes = patch.durationMinutes ? parseInt(patch.durationMinutes, 10) || null : null;
    if (patch.notes !== undefined) next.notes = String(patch.notes).trim();
    if (patch.recurrence !== undefined) next.recurrence = patch.recurrence;
    if (patch.intervalDays !== undefined) next.intervalDays = Math.max(1, parseInt(patch.intervalDays, 10) || 1);
    if (patch.daysOfWeek !== undefined && Array.isArray(patch.daysOfWeek)) {
      next.daysOfWeek = patch.daysOfWeek.map(Number).filter((d) => d >= 0 && d <= 6);
    }
    if (patch.monthDay !== undefined) next.monthDay = patch.monthDay ? Math.min(31, Math.max(1, parseInt(patch.monthDay, 10))) : null;
    if (patch.times !== undefined && Array.isArray(patch.times)) {
      const cleaned = [...new Set(patch.times.map((t) => String(t).trim()).filter((t) => /^\d{2}:\d{2}$/.test(t)))].sort();
      if (cleaned.length > 0) next.times = cleaned;
    }
    if (patch.startDate !== undefined && patch.startDate) next.startDate = patch.startDate;
    if (patch.endDate !== undefined) next.endDate = patch.endDate || null;
    if (patch.deliveryMode !== undefined) next.deliveryMode = patch.deliveryMode;
    if (patch.targetUserId !== undefined) next.targetUserId = String(patch.targetUserId).trim();
    if (patch.targetChannelId !== undefined) next.targetChannelId = String(patch.targetChannelId).trim();
    if (patch.followUpMinutes !== undefined) next.followUpMinutes = Math.max(0, parseInt(patch.followUpMinutes, 10) || 0);
    if (patch.active !== undefined) next.active = Boolean(patch.active);
    next.isSample = false;

    this.data.reminders[idx] = next;
    this.save();
    this.emitChange("reminders_updated", { action: "update", reminder: next });
    return { ...next, recurrenceLabel: formatRecurrenceLabel(next) };
  }

  deleteReminder(id) {
    const before = this.data.reminders.length;
    this.data.reminders = this.data.reminders.filter((r) => r.id !== id);
    if (this.data.reminders.length === before) return false;
    this.data.snoozes = this.data.snoozes.filter((s) => s.reminderId !== id);
    this.save();
    this.emitChange("reminders_updated", { action: "delete", id });
    return true;
  }

  clearSampleData() {
    this.data.reminders = this.data.reminders.filter((r) => !r.isSample);
    this.save();
    this.emitChange("reminders_updated", { action: "clear_samples" });
    return this.getReminders();
  }

  setOccurrenceStatus(occKey, status, meta = {}) {
    if (status === "pending") {
      delete this.data.completions[occKey];
    } else {
      this.data.completions[occKey] = {
        status, // done | skipped
        timestamp: Date.now(),
        by: meta.by || "dashboard",
        note: meta.note || "",
      };
      // Cancel any pending snoozes for this occurrence once done/skipped
      this.data.snoozes = this.data.snoozes.filter((s) => s.occKey !== occKey);
    }
    this.save();
    this.emitChange("occurrence_updated", { occKey, status, completion: this.data.completions[occKey] || null });
    return this.data.completions[occKey] || null;
  }

  getOccurrenceStatus(occKey) {
    return this.data.completions[occKey] || null;
  }

  markSent(occKey, kind = "main") {
    const key = kind === "main" ? occKey : `${occKey}__${kind}`;
    this.data.sentLogs[key] = Date.now();
    // Prune sentLogs older than 35 days to keep file tiny
    const cutoff = Date.now() - 35 * 86400000;
    for (const [k, ts] of Object.entries(this.data.sentLogs)) {
      if (ts < cutoff) delete this.data.sentLogs[k];
    }
    this.save();
  }

  wasSent(occKey, kind = "main") {
    const key = kind === "main" ? occKey : `${occKey}__${kind}`;
    return Boolean(this.data.sentLogs[key]);
  }

  addSnooze({ reminderId, occKey, minutes = 15 }) {
    const snooze = {
      id: `snz-${crypto.randomBytes(3).toString("hex")}`,
      reminderId,
      occKey,
      triggerAt: Date.now() + Math.max(1, minutes) * 60000,
    };
    this.data.snoozes.push(snooze);
    this.save();
    this.emitChange("snooze_added", snooze);
    return snooze;
  }

  popDueSnoozes(nowMs = Date.now()) {
    const due = this.data.snoozes.filter((s) => s.triggerAt <= nowMs);
    if (due.length > 0) {
      this.data.snoozes = this.data.snoozes.filter((s) => s.triggerAt > nowMs);
      this.save();
    }
    return due;
  }

  getCalendarOccurrences(startDateStr, endDateStr) {
    return expandOccurrencesForRange(this.data.reminders, startDateStr, endDateStr, this.data.completions);
  }

  getDms() {
    if (!this.data.dms) this.data.dms = {};
    return Object.values(this.data.dms).sort((a, b) => (b.lastTimestamp || 0) - (a.lastTimestamp || 0));
  }

  ensureConvo(userId, meta = {}) {
    if (!this.data.dms) this.data.dms = {};
    if (!this.data.dms[userId]) {
      this.data.dms[userId] = {
        userId,
        username: meta.username || userId,
        tag: meta.tag || meta.username || userId,
        avatar: meta.avatar || null,
        lastTimestamp: 0,
        messages: [],
      };
    }
    const convo = this.data.dms[userId];
    if (meta.username) convo.username = meta.username;
    if (meta.tag) convo.tag = meta.tag;
    if (meta.avatar) convo.avatar = meta.avatar;
    return convo;
  }

  pushDmMessage({
    userId,
    username,
    tag,
    avatar,
    discordMessageId = null,
    content = "",
    direction = "in",
    kind = "text",
    embed = null,
    attachments = [],
    reactions = [],
    buttonAction = null,
    replyTo = null,
    timestamp = null,
  }) {
    if (!userId) return null;
    const convo = this.ensureConvo(userId, { username, tag, avatar });

    // Prevent duplicates when syncing from Discord
    if (discordMessageId) {
      const existing = convo.messages.find((m) => m.discordMessageId === discordMessageId);
      if (existing) {
        if (attachments && attachments.length) existing.attachments = attachments;
        if (embed && !existing.embed) existing.embed = embed;
        if (reactions && reactions.length) existing.reactions = reactions;
        if (content && !existing.content) existing.content = content;
        this.save();
        this.emitChange("dm_updated", { userId, message: existing });
        return existing;
      }
    }

    const msg = {
      discordMessageId: discordMessageId || null,
      content: String(content || ""),
      direction: direction === "out" ? "out" : "in",
      kind,
      embed: embed || null,
      attachments: Array.isArray(attachments) ? attachments : [],
      reactions: Array.isArray(reactions) ? reactions : [],
      buttonAction: buttonAction || null,
      replyTo: replyTo || null,
      timestamp: timestamp || Date.now(),
      editedAt: null,
      deleted: false,
    };
    convo.messages.push(msg);
    convo.messages.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
    if (convo.messages.length > 250) convo.messages.splice(0, convo.messages.length - 250);
    convo.lastTimestamp = Math.max(convo.lastTimestamp || 0, msg.timestamp);
    this.save();
    this.emitChange("dm_new", { userId, convo, message: msg });
    return msg;
  }

  updateDmByDiscordId(discordMessageId, patch = {}) {
    if (!discordMessageId || !this.data.dms) return null;
    for (const [userId, convo] of Object.entries(this.data.dms)) {
      const msg = (convo.messages || []).find((m) => m.discordMessageId === discordMessageId);
      if (!msg) continue;
      if (patch.content !== undefined) msg.content = String(patch.content || "");
      if (patch.attachments !== undefined) msg.attachments = patch.attachments;
      if (patch.embed !== undefined) msg.embed = patch.embed;
      if (patch.reactions !== undefined) msg.reactions = patch.reactions;
      if (patch.buttonAction !== undefined) msg.buttonAction = patch.buttonAction;
      if (patch.editedAt !== undefined) msg.editedAt = patch.editedAt;
      if (patch.deleted !== undefined) msg.deleted = Boolean(patch.deleted);
      this.save();
      this.emitChange("dm_updated", { userId, message: msg });
      return msg;
    }
    return null;
  }

  updateDmReaction(userId, discordMessageId, emoji, delta = 1) {
    if (!discordMessageId || !this.data.dms) return null;
    for (const [uid, convo] of Object.entries(this.data.dms)) {
      if (userId && uid !== userId && !convo.messages.some((m) => m.discordMessageId === discordMessageId)) continue;
      const msg = (convo.messages || []).find((m) => m.discordMessageId === discordMessageId);
      if (!msg) continue;
      if (!Array.isArray(msg.reactions)) msg.reactions = [];
      let entry = msg.reactions.find((r) => r.emoji === emoji);
      if (!entry && delta > 0) {
        entry = { emoji, count: 0 };
        msg.reactions.push(entry);
      }
      if (entry) {
        entry.count = Math.max(0, (entry.count || 0) + delta);
        if (entry.count === 0) {
          msg.reactions = msg.reactions.filter((r) => r.emoji !== emoji);
        }
      }
      this.save();
      this.emitChange("dm_updated", { userId: uid, message: msg });
      return msg;
    }
    return null;
  }

  /* ---------- Notebook ---------- */
  getNotes() {
    if (!Array.isArray(this.data.notes)) this.data.notes = [];
    return [...this.data.notes].sort((a, b) => {
      if (Boolean(b.pinned) !== Boolean(a.pinned)) return b.pinned ? 1 : -1;
      return (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0);
    });
  }

  createNote(input = {}) {
    if (!Array.isArray(this.data.notes)) this.data.notes = [];
    const note = {
      id: `note-${crypto.randomBytes(4).toString("hex")}`,
      title: String(input.title || "ملاحظة جديدة").trim(),
      content: String(input.content || ""),
      color: String(input.color || "strawberry"), // strawberry | cream | lavender | sage | butter | slate
      pinned: Boolean(input.pinned),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    this.data.notes.unshift(note);
    this.save();
    this.emitChange("notes_updated", { action: "create", note });
    return note;
  }

  updateNote(id, patch = {}) {
    if (!Array.isArray(this.data.notes)) this.data.notes = [];
    const note = this.data.notes.find((n) => n.id === id);
    if (!note) return null;
    if (patch.title !== undefined) note.title = String(patch.title || "").trim();
    if (patch.content !== undefined) note.content = String(patch.content || "");
    if (patch.color !== undefined) note.color = String(patch.color || "strawberry");
    if (patch.pinned !== undefined) note.pinned = Boolean(patch.pinned);
    note.updatedAt = Date.now();
    this.save();
    this.emitChange("notes_updated", { action: "update", note });
    return note;
  }

  deleteNote(id) {
    if (!Array.isArray(this.data.notes)) return false;
    const before = this.data.notes.length;
    this.data.notes = this.data.notes.filter((n) => n.id !== id);
    if (this.data.notes.length === before) return false;
    this.save();
    this.emitChange("notes_updated", { action: "delete", id });
    return true;
  }

  getTodayStats() {
    const now = getNowParts(this.data.settings.timezone);
    const todayItems = this.getCalendarOccurrences(now.dateStr, now.dateStr);
    const total = todayItems.length;
    const done = todayItems.filter((i) => i.status === "done").length;
    const skipped = todayItems.filter((i) => i.status === "skipped").length;
    const pending = total - done - skipped;

    const meds = todayItems.filter((i) => i.category === "medication");
    const medsDone = meds.filter((i) => i.status === "done").length;

    const study = todayItems.filter((i) => i.category === "study");
    const studyDone = study.filter((i) => i.status === "done").length;

    // 7-day adherence for medications
    const weekStart = addDays(now.dateStr, -6);
    const weekItems = this.getCalendarOccurrences(weekStart, now.dateStr).filter(
      (i) => i.category === "medication" && (i.date < now.dateStr || i.time <= now.timeStr || i.status === "done")
    );
    const weekDone = weekItems.filter((i) => i.status === "done").length;
    const adherencePercent = weekItems.length > 0 ? Math.round((weekDone / weekItems.length) * 100) : 100;

    return {
      date: now.dateStr,
      time: now.timeStr,
      timezone: now.timezone,
      total,
      done,
      skipped,
      pending,
      completionPercent: total > 0 ? Math.round((done / total) * 100) : 100,
      medsTotal: meds.length,
      medsDone,
      studyTotal: study.length,
      studyDone,
      adherencePercent,
    };
  }
}

const storeService = new StoreService();
module.exports = { storeService, CATEGORY_META };
