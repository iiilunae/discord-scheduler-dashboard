"use strict";

/**
 * Timezone-aware date & recurrence utilities (no external dependencies).
 * All date keys use YYYY-MM-DD and times use HH:MM (24-hour).
 */

const DAY_NAMES_AR = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const DAY_SHORT_AR = ["أحد", "إثن", "ثلا", "أرب", "خمي", "جمع", "سبت"];

function getNowParts(timezone = "Africa/Cairo") {
  const now = new Date();
  let tz = timezone;
  try {
    new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(now);
  } catch {
    tz = "UTC";
  }

  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const parts = {};
  for (const p of fmt.formatToParts(now)) {
    parts[p.type] = p.value;
  }

  const hour = parts.hour === "24" ? "00" : parts.hour;
  const dateStr = `${parts.year}-${parts.month}-${parts.day}`;
  const timeStr = `${hour}:${parts.minute}`;
  const dateTimeKey = `${dateStr}T${timeStr}`;
  const dayOfWeek = getDayOfWeek(dateStr);

  return {
    dateStr,
    timeStr,
    second: parts.second,
    dateTimeKey,
    dayOfWeek,
    timestamp: now.getTime(),
    timezone: tz,
  };
}

function parseDateKey(dateStr) {
  const [y, m, d] = String(dateStr).split("-").map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

function formatDateKey(utcMs) {
  const d = new Date(utcMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function diffDays(fromDateStr, toDateStr) {
  return Math.round((parseDateKey(toDateStr) - parseDateKey(fromDateStr)) / 86400000);
}

function addDays(dateStr, days) {
  return formatDateKey(parseDateKey(dateStr) + days * 86400000);
}

function getDayOfWeek(dateStr) {
  return new Date(parseDateKey(dateStr)).getUTCDay(); // 0 = Sun ... 6 = Sat
}

function getDayOfMonth(dateStr) {
  return new Date(parseDateKey(dateStr)).getUTCDate();
}

function normalizeTimes(reminder) {
  if (Array.isArray(reminder.times) && reminder.times.length > 0) {
    return [...new Set(reminder.times.map((t) => String(t).trim()).filter((t) => /^\d{2}:\d{2}$/.test(t)))].sort();
  }
  if (reminder.time && /^\d{2}:\d{2}$/.test(reminder.time)) {
    return [reminder.time];
  }
  return ["09:00"];
}

function occursOnDate(reminder, dateStr) {
  if (!reminder || reminder.active === false) return false;
  const startDate = reminder.startDate || dateStr;
  if (dateStr < startDate) return false;
  if (reminder.endDate && dateStr > reminder.endDate) return false;

  const daysDiff = diffDays(startDate, dateStr);
  const dow = getDayOfWeek(dateStr);
  const rec = reminder.recurrence || "daily";

  switch (rec) {
    case "once":
      return dateStr === startDate;
    case "daily":
      return true;
    case "every_other_day":
      return daysDiff % 2 === 0;
    case "every_n_days": {
      const interval = Math.max(1, parseInt(reminder.intervalDays, 10) || 2);
      return daysDiff % interval === 0;
    }
    case "weekly": {
      if (Array.isArray(reminder.daysOfWeek) && reminder.daysOfWeek.length > 0) {
        return reminder.daysOfWeek.includes(dow);
      }
      return dow === getDayOfWeek(startDate);
    }
    case "specific_days": {
      const days = Array.isArray(reminder.daysOfWeek) ? reminder.daysOfWeek : [];
      return days.includes(dow);
    }
    case "monthly": {
      const targetDay = parseInt(reminder.monthDay, 10) || getDayOfMonth(startDate);
      return getDayOfMonth(dateStr) === targetDay;
    }
    default:
      return false;
  }
}

function formatRecurrenceLabel(reminder) {
  const rec = reminder.recurrence || "daily";
  switch (rec) {
    case "once":
      return `مرة واحدة (${reminder.startDate || ""})`;
    case "daily":
      return "يومياً";
    case "every_other_day":
      return "يوم ويوم";
    case "every_n_days":
      return `كل ${reminder.intervalDays || 2} أيام`;
    case "weekly": {
      const dow =
        Array.isArray(reminder.daysOfWeek) && reminder.daysOfWeek.length > 0
          ? reminder.daysOfWeek[0]
          : getDayOfWeek(reminder.startDate || "2026-01-01");
      return `أسبوعياً (${DAY_NAMES_AR[dow]})`;
    }
    case "specific_days": {
      const days = (reminder.daysOfWeek || []).map((d) => DAY_SHORT_AR[d]).join("، ");
      return days ? `أيام: ${days}` : "أيام محددة";
    }
    case "monthly": {
      const md = reminder.monthDay || getDayOfMonth(reminder.startDate || "2026-01-01");
      return `شهرياً (يوم ${md})`;
    }
    default:
      return rec;
  }
}

function expandOccurrencesForRange(reminders, startDateStr, endDateStr, completionsMap = {}) {
  const items = [];
  const totalDays = Math.min(400, Math.max(0, diffDays(startDateStr, endDateStr)));

  for (let i = 0; i <= totalDays; i++) {
    const dateStr = addDays(startDateStr, i);
    for (const r of reminders) {
      if (!occursOnDate(r, dateStr)) continue;
      const times = normalizeTimes(r);
      for (const time of times) {
        const occKey = `${r.id}__${dateStr}__${time}`;
        const log = completionsMap[occKey] || null;
        items.push({
          occKey,
          reminderId: r.id,
          title: r.title,
          category: r.category || "other",
          color: r.color || null,
          notes: r.notes || "",
          dosage: r.dosage || "",
          subject: r.subject || "",
          durationMinutes: r.durationMinutes || null,
          date: dateStr,
          time,
          recurrence: r.recurrence,
          recurrenceLabel: formatRecurrenceLabel(r),
          status: log ? log.status : "pending", // pending | done | skipped | snoozed
          completedAt: log ? log.timestamp : null,
          deliveryMode: r.deliveryMode || "default",
          followUpMinutes: r.followUpMinutes || 0,
        });
      }
    }
  }

  items.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.time.localeCompare(b.time);
  });

  return items;
}

module.exports = {
  DAY_NAMES_AR,
  DAY_SHORT_AR,
  getNowParts,
  parseDateKey,
  formatDateKey,
  diffDays,
  addDays,
  getDayOfWeek,
  getDayOfMonth,
  normalizeTimes,
  occursOnDate,
  formatRecurrenceLabel,
  expandOccurrencesForRange,
};
