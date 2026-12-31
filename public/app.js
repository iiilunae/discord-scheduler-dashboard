"use strict";

const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5]; // Saturday -> Friday

const I18N = {
  ar: {
    dir: "rtl",
    days: ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
    daysShort: ["أحد", "إثن", "ثلا", "أرب", "خمي", "جمع", "سبت"],
    months: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
    langSwitchLabel: "EN",
    themeDark: "داكن",
    themeLight: "فاتح",
    addReminderBtn: "إضافة تذكير جديد",
    groupWorkspace: "مساحة العمل",
    groupDatabases: "القواعد والخطط",
    groupCustomize: "التخصيص",
    navToday: "اليوم",
    navCalendar: "التقويم",
    navMeds: "الأدوية",
    navStudy: "جدول المذاكرة",
    navAll: "كل التذكيرات",
    navNotebook: "النوت بوك",
    navMusic: "الميوزك",
    navChat: "الشات",
    navSettings: "إعدادات البوت",
    groupCustomize: "التخصيص والإدارة",
    chatSelect: "اختر محادثة أو اكتب User ID",
    chatEmpty: "لا توجد رسائل خاصة بعد",
    chatNoMsgs: "لا توجد رسائل في هذه المحادثة",
    chatPlaceholder: "اكتب رسالتك هنا...",
    chatSend: "إرسال",
    chatSent: "تم إرسال الرسالة ✅",
    quickMed: "💊 دواء",
    quickStudy: "📚 مذاكرة",
    statusOnline: (n) => `متصل بديسكورد (${n})`,
    statusStandalone: "وضع المعاينة المحلي",
    bannerHtml: `✨ الداشبورد شغالة الآن في <strong>وضع المعاينة المحلي</strong> — أضف <code>BOT_TOKEN</code> في ملف <code>.env</code> لتفعيل إشعارات الديسكورد الحية.`,
    bannerBtn: "الإعدادات ←",
    greetingTitle: (nick) => `أهلاً يا ${nick} 🤍`,
    greetingSub: (d) => `جدول النهاردة (${d})`,
    views: {
      calendar: { title: "التقويم", subtitle: "عرض شهري وأسبوعي زي Google Calendar" },
      medications: { title: "الأدوية والفيتامينات", subtitle: "يومي، يوم ويوم، أسبوعي، أو أي جدول مخصص" },
      study: { title: "جدول المذاكرة", subtitle: "خطة أسبوعية منظمة لكل المواد والحصص" },
      all: { title: "كل التذكيرات", subtitle: "قاعدة بيانات شاملة زي Notion مع بحث وفلترة" },
      notebook: { title: "النوت بوك", subtitle: "دفتر ملاحظات وملخصات مرتبط بالبوت لحظياً" },
      music: { title: "الميوزك", subtitle: "شغّل الأغاني واتحكم فيها لايف في الروم الصوتي" },
      chat: { title: "الشات", subtitle: "عرض المحادثات والرد كالبوت مباشرة" },
      settings: { title: "إعدادات البوت", subtitle: "ربط ديسكورد، المنطقة الزمنية، ونبرة التذكير" },
    },
    cats: {
      medication: "دواء",
      study: "مذاكرة",
      habit: "عادة يومية",
      appointment: "موعد",
      other: "تذكير",
    },
    kpiDone: "إنجاز اليوم",
    kpiMeds: "💊 أدوية اليوم",
    kpiMedsUnit: "جرعة",
    kpiStudy: "📚 جلسات المذاكرة",
    kpiStudyUnit: "جلسة",
    kpiAdherence: "🔥 التزام آخر 7 أيام",
    kpiAdherenceUnit: "للأدوية",
    completedOf: (d, t) => `${d}/${t} مكتمل`,
    groupMorning: "🌅 الصباح (قبل 12:00 PM)",
    groupAfternoon: "☀️ بعد الظهر (12:00 PM – 6:00 PM)",
    groupEvening: "🌙 المساء (بعد 6:00 PM)",
    emptyToday: "✨ يومك فاضي النهاردة! اضغطي \"إضافة تذكير جديد\" لإضافة دواء أو جلسة مذاكرة.",
    skipTitle: "تخطي اليوم",
    editTitle: "تعديل",
    deleteTitle: "حذف",
    testTitle: "تجربة إشعار ديسكورد",
    toggleTitle: "تشغيل/إيقاف",
    doneToast: "شطورة! اتسجل كمكتمل ✅",
    calToday: "اليوم",
    calMonth: "شهري",
    calWeek: "أسبوعي",
    calMore: (n) => `+${n} أخرى`,
    calEmpty: "فاضي",
    restLabel: "راحة",
    medsHeading: "💊 متابعة الأدوية والفيتامينات",
    medsSub: "يومي، يوم ويوم، كل X أيام، أو أسبوعي — مع جرعات ومواعيد متعددة في اليوم.",
    addMedBtn: "＋ إضافة دواء",
    emptyMeds: "مفيش أدوية مسجلة لسه — أضيفي أول دواء أو فيتامين من الزرار فوق.",
    testNotifyBtn: "🔔 تجربة إشعار",
    studyHeading: "📚 جدول المذاكرة الأسبوعي",
    studySub: "تنظيم المواد والمواعيد والمدد بشكل أسبوعي واضح زي Google Calendar.",
    addStudyBtn: "＋ إضافة جلسة مذاكرة",
    searchPlaceholder: "🔍 ابحث في التذكيرات...",
    allCategoriesOpt: "كل التصنيفات",
    clearSamplesBtn: "مسح البيانات التجريبية",
    addGenericBtn: "＋ إضافة تذكير",
    thStatus: "الحالة",
    thTitle: "العنوان",
    thCategory: "التصنيف",
    thRecurrence: "التكرار",
    thTimes: "الأوقات",
    thDetails: "التفاصيل",
    thActions: "إجراءات",
    noMatches: "لا توجد نتائج مطابقة.",
    settingsHeading: "⚙️ إعدادات البوت والتنبيهات",
    settingsSub: "كل تعديل بيتحفظ فوراً ويسمّع في بوت ديسكورد.",
    saveSettingsBtn: "💾 حفظ الإعدادات",
    setBotName: "اسم البوت",
    setOwnerNick: "الاسم اللطيف للمستخدم",
    setTimezone: "المنطقة الزمنية (Timezone)",
    setTone: "أسلوب الرسائل",
    setToneCaring: "حنون ولطيف 🤍 (PulseSchedule)",
    setToneConcise: "مختصر ومباشر",
    setDelivery: "طريقة إرسال التذكير الافتراضية",
    setDeliveryDm: "رسالة خاصة (DM)",
    setDeliveryCh: "قناة في السيرفر (Channel)",
    setFollowUp: "تذكير متابعة تلقائي (بالدقائق)",
    setUserId: "Discord User ID (للـ DM فقط)",
    setChannelId: "قناة ديسكورد (اختياري)",
    modalNewTitle: "إضافة تذكير جديد",
    modalEditTitle: (t) => `تعديل: ${t}`,
    lblCat: "التصنيف",
    lblTitle: "العنوان *",
    lblDosage: "الجرعة (اختياري)",
    lblSubject: "المادة",
    lblDuration: "المدة (دقيقة)",
    lblRecurrence: "نظام التكرار",
    lblStartDate: "تاريخ البداية",
    lblInterval: "كل كام يوم؟",
    lblDays: "اختر الأيام",
    lblMonthDay: "يوم كام في الشهر؟",
    lblTimes: "الأوقات (يمكن إضافة أكثر من وقت باليوم)",
    addTimeBtn: "＋ إضافة وقت آخر",
    lblEndDate: "تاريخ انتهاء (اختياري)",
    lblFollowUp: "متابعة لو متعملش بعد (دقيقة)",
    lblNotes: "ملاحظات",
    deleteBtn: "🗑️ حذف",
    cancelBtn: "إلغاء",
    saveBtn: "حفظ التذكير",
    addOnDayBtn: "＋ إضافة في هذا اليوم",
    dayEmpty: "لا توجد تذكيرات في هذا اليوم.",
    confirmDelete: "متأكدة إنك عاوزة تحذفي التذكير ده؟",
    confirmClearSamples: "مسح كل البيانات التجريبية فقط (مع الاحتفاظ بتذكيراتك الحقيقية)؟",
    toastSaved: "تم حفظ التذكير ومزامنته مع البوت ✨",
    toastUpdated: "تم حفظ التعديل ✅",
    toastDeleted: "تم الحذف 🗑️",
    toastSettings: "تم حفظ الإعدادات 💾",
    toastActive: "تم تفعيل التذكير",
    toastPaused: "تم إيقاف التذكير مؤقتاً",
    toastTest: "تم إرسال إشعار تجريبي على ديسكورد! 🔔",
    toastSamplesCleared: "تم مسح البيانات التجريبية",
    recOpts: {
      daily: "يومياً",
      every_other_day: "يوم ويوم",
      every_n_days: "كل X يوم",
      weekly: "مرة في الأسبوع",
      specific_days: "أيام محددة من الأسبوع",
      monthly: "مرة في الشهر",
      once: "مرة واحدة فقط",
    },
    recLabel(r) {
      const rec = r.recurrence || "daily";
      if (rec === "once") return `مرة واحدة (${r.startDate || ""})`;
      if (rec === "daily") return "يومياً";
      if (rec === "every_other_day") return "يوم ويوم";
      if (rec === "every_n_days") return `كل ${r.intervalDays || 2} أيام`;
      if (rec === "weekly") {
        const d = Array.isArray(r.daysOfWeek) && r.daysOfWeek.length ? r.daysOfWeek[0] : parseDate(r.startDate || "2026-01-01").getUTCDay();
        return `أسبوعياً (${I18N.ar.days[d]})`;
      }
      if (rec === "specific_days") {
        const list = (r.daysOfWeek || []).map((d) => I18N.ar.daysShort[d]).join("، ");
        return list ? `أيام: ${list}` : "أيام محددة";
      }
      if (rec === "monthly") return `شهرياً (يوم ${r.monthDay || 1})`;
      return rec;
    },
    minShort: "د",
  },
  en: {
    dir: "ltr",
    days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    daysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    langSwitchLabel: "عربي",
    themeDark: "Dark",
    themeLight: "Light",
    addReminderBtn: "New Reminder",
    groupWorkspace: "Workspace",
    groupDatabases: "Databases & Plans",
    groupCustomize: "Customize",
    navToday: "Today",
    navCalendar: "Calendar",
    navMeds: "Medications",
    navStudy: "Study Schedule",
    navAll: "All Reminders",
    navNotebook: "Notebook",
    navMusic: "Music",
    navChat: "Chat",
    navSettings: "Bot Settings",
    chatSelect: "Select a conversation or enter User ID",
    chatEmpty: "No DM conversations yet",
    chatNoMsgs: "No messages in this conversation",
    chatPlaceholder: "Type your message...",
    chatSend: "Send",
    chatSent: "Message sent ✅",
    quickMed: "💊 Med",
    quickStudy: "📚 Study",
    statusOnline: (n) => `Discord Online (${n})`,
    statusStandalone: "Local Preview Mode",
    bannerHtml: `✨ Dashboard is running in <strong>Local Preview Mode</strong> — add <code>BOT_TOKEN</code> to <code>.env</code> to enable live Discord DM reminders.`,
    bannerBtn: "Settings →",
    greetingTitle: (nick) => `Hey ${nick} 🤍`,
    greetingSub: (d) => `Today's schedule (${d})`,
    views: {
      calendar: { title: "Calendar", subtitle: "Google Calendar-style month & week views" },
      medications: { title: "Medications & Vitamins", subtitle: "Daily, every other day, weekly, or custom schedules" },
      study: { title: "Study Schedule", subtitle: "Weekly timetable for subjects & study sessions" },
      all: { title: "All Reminders", subtitle: "Notion-style database with search & filters" },
      notebook: { title: "Notebook", subtitle: "Cozy notes synced live with Discord" },
      music: { title: "Music", subtitle: "Play YouTube music & control voice channels live" },
      chat: { title: "Chat", subtitle: "View DM chats and reply directly as the bot" },
      settings: { title: "Bot Settings", subtitle: "Discord user lock, timezone & reminder tone" },
    },
    cats: {
      medication: "Medication",
      study: "Study",
      habit: "Habit",
      appointment: "Appointment",
      other: "Reminder",
    },
    kpiDone: "Today's Progress",
    kpiMeds: "💊 Today's Meds",
    kpiMedsUnit: "doses",
    kpiStudy: "📚 Study Sessions",
    kpiStudyUnit: "sessions",
    kpiAdherence: "🔥 7-Day Adherence",
    kpiAdherenceUnit: "meds",
    completedOf: (d, t) => `${d}/${t} done`,
    groupMorning: "🌅 Morning (before 12:00 PM)",
    groupAfternoon: "☀️ Afternoon (12:00 PM – 6:00 PM)",
    groupEvening: "🌙 Evening (after 6:00 PM)",
    emptyToday: "✨ Nothing scheduled today! Click \"New Reminder\" to add a med or study session.",
    skipTitle: "Skip today",
    editTitle: "Edit",
    deleteTitle: "Delete",
    testTitle: "Send test Discord DM",
    toggleTitle: "Enable / Pause",
    doneToast: "Nice! Marked as done ✅",
    calToday: "Today",
    calMonth: "Month",
    calWeek: "Week",
    calMore: (n) => `+${n} more`,
    calEmpty: "Free",
    restLabel: "Rest",
    medsHeading: "💊 Medications & Vitamins",
    medsSub: "Daily, every other day, every X days, or weekly — with multiple times per day.",
    addMedBtn: "＋ Add Medication",
    emptyMeds: "No medications yet — add your first med or vitamin above.",
    testNotifyBtn: "🔔 Test DM",
    studyHeading: "📚 Weekly Study Schedule",
    studySub: "Organized weekly view for subjects, times, and durations.",
    addStudyBtn: "＋ Add Study Session",
    searchPlaceholder: "🔍 Search reminders...",
    allCategoriesOpt: "All Categories",
    clearSamplesBtn: "Clear Sample Data",
    addGenericBtn: "＋ Add Reminder",
    thStatus: "Status",
    thTitle: "Title",
    thCategory: "Category",
    thRecurrence: "Repeat",
    thTimes: "Times",
    thDetails: "Details",
    thActions: "Actions",
    noMatches: "No matching reminders.",
    settingsHeading: "⚙️ Bot & Reminder Settings",
    settingsSub: "Changes save immediately and sync live with Discord.",
    saveSettingsBtn: "💾 Save Settings",
    setBotName: "Bot Name",
    setOwnerNick: "Nickname",
    setTimezone: "Timezone",
    setTone: "Message Tone",
    setToneCaring: "Caring & Sweet 🤍 (PulseSchedule)",
    setToneConcise: "Short & Concise",
    setDelivery: "Default Delivery",
    setDeliveryDm: "Direct Message (DM)",
    setDeliveryCh: "Server Channel",
    setFollowUp: "Auto Follow-up Nudge (minutes)",
    setUserId: "Discord User ID (DM only)",
    setChannelId: "Channel ID (optional)",
    modalNewTitle: "New Reminder",
    modalEditTitle: (t) => `Edit: ${t}`,
    lblCat: "Category",
    lblTitle: "Title *",
    lblDosage: "Dosage (optional)",
    lblSubject: "Subject",
    lblDuration: "Duration (minutes)",
    lblRecurrence: "Repeat Rule",
    lblStartDate: "Start Date",
    lblInterval: "Every how many days?",
    lblDays: "Select Days",
    lblMonthDay: "Day of month",
    lblTimes: "Times (add multiple times per day)",
    addTimeBtn: "＋ Add another time",
    lblEndDate: "End Date (optional)",
    lblFollowUp: "Follow-up if missed (minutes)",
    lblNotes: "Notes",
    deleteBtn: "🗑️ Delete",
    cancelBtn: "Cancel",
    saveBtn: "Save Reminder",
    addOnDayBtn: "＋ Add on this day",
    dayEmpty: "No reminders scheduled on this day.",
    confirmDelete: "Are you sure you want to delete this reminder?",
    confirmClearSamples: "Clear sample data only (keeping your real reminders)?",
    toastSaved: "Reminder saved & synced ✨",
    toastUpdated: "Changes saved ✅",
    toastDeleted: "Deleted 🗑️",
    toastSettings: "Settings saved 💾",
    toastActive: "Reminder enabled",
    toastPaused: "Reminder paused",
    toastTest: "Test DM sent to Discord! 🔔",
    toastSamplesCleared: "Sample data cleared",
    recOpts: {
      daily: "Daily",
      every_other_day: "Every other day",
      every_n_days: "Every X days",
      weekly: "Weekly",
      specific_days: "Specific weekdays",
      monthly: "Monthly",
      once: "Once",
    },
    recLabel(r) {
      const rec = r.recurrence || "daily";
      if (rec === "once") return `Once (${r.startDate || ""})`;
      if (rec === "daily") return "Daily";
      if (rec === "every_other_day") return "Every other day";
      if (rec === "every_n_days") return `Every ${r.intervalDays || 2} days`;
      if (rec === "weekly") {
        const d = Array.isArray(r.daysOfWeek) && r.daysOfWeek.length ? r.daysOfWeek[0] : parseDate(r.startDate || "2026-01-01").getUTCDay();
        return `Weekly (${I18N.en.days[d]})`;
      }
      if (rec === "specific_days") {
        const list = (r.daysOfWeek || []).map((d) => I18N.en.daysShort[d]).join(", ");
        return list ? `Days: ${list}` : "Specific days";
      }
      if (rec === "monthly") return `Monthly (day ${r.monthDay || 1})`;
      return rec;
    },
    minShort: "m",
  },
};

const state = {
  lang: localStorage.getItem("vmw_lang") || "ar",
  role: "preview", // admin | user | preview
  view: "today",
  calMode: "month",
  calCursor: null,
  todayDate: null,
  bot: null,
  settings: {},
  categories: {},
  reminders: [],
  todayOccurrences: [],
  stats: {},
  dms: [],
  channels: [],
  chatMode: "dms", // dms | channels
  activeChannelId: null,
  channelMessages: [],
  notes: [],
  editingNoteId: null,
  noteColor: "strawberry",
  musicState: { voiceChannels: [], players: [] },
  activeDmUserId: null,
  chatReplyTo: null, // { id, author, content }
  chatAttachment: null, // { name, dataBase64, contentType }
  gifTab: "categories",
  gifFavs: JSON.parse(localStorage.getItem("vmw_fav_gifs") || "[]"),
  editingId: null,
  modalCategory: "medication",
  modalDays: new Set(),
  dayModalDate: null,
  socket: null,
};

function t() {
  return I18N[state.lang] || I18N.ar;
}

function fmtTime12(hhmm) {
  if (!hhmm || !String(hhmm).includes(":")) return String(hhmm || "");
  const [hStr, mStr] = String(hhmm).split(":");
  const h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return String(hhmm);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(mStr).padStart(2, "0")} ${period}`;
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function fmtDate(dt) {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(dateStr, n) {
  const dt = parseDate(dateStr);
  dt.setUTCDate(dt.getUTCDate() + n);
  return fmtDate(dt);
}

function startOfWeekSat(dateStr) {
  const dow = parseDate(dateStr).getUTCDay();
  const diff = (dow + 1) % 7;
  return addDays(dateStr, -diff);
}

function toast(msg) {
  const stack = document.getElementById("toastStack");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

async function api(url, opts = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    ...opts,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

/* ---------- Language & Theme ---------- */
function applyLanguage() {
  const L = t();
  document.documentElement.lang = state.lang;
  document.documentElement.dir = L.dir;

  const setText = (sel, txt) => {
    const el = document.querySelector(sel);
    if (el) el.textContent = txt;
  };

  setText("#langLabel", L.langSwitchLabel);
  setText("#langTopBtn", L.langSwitchLabel);
  setText("#openNewModalBtn span:last-child", L.addReminderBtn);

  const navGroups = document.querySelectorAll(".nav-group-label");
  if (navGroups[0]) navGroups[0].textContent = L.groupWorkspace;
  if (navGroups[1]) navGroups[1].textContent = L.groupDatabases;
  if (navGroups[2]) navGroups[2].textContent = L.groupCustomize;

  setText(`.nav-item[data-view="today"] span:nth-child(2)`, L.navToday);
  setText(`.nav-item[data-view="calendar"] span:nth-child(2)`, L.navCalendar);
  setText(`.nav-item[data-view="medications"] span:nth-child(2)`, L.navMeds);
  setText(`.nav-item[data-view="study"] span:nth-child(2)`, L.navStudy);
  setText(`.nav-item[data-view="all"] span:nth-child(2)`, L.navAll);
  setText(`.nav-item[data-view="notebook"] span:nth-child(2)`, L.navNotebook);
  setText(`.nav-item[data-view="music"] span:nth-child(2)`, L.navMusic);
  setText(`.nav-item[data-view="chat"] span:nth-child(2)`, L.navChat);
  setText(`.nav-item[data-view="settings"] span:nth-child(2)`, L.navSettings);
  const composeInput = document.getElementById("chatComposeInput");
  if (composeInput) composeInput.placeholder = L.chatPlaceholder;
  setText("#chatSendBtn", L.chatSend);

  setText("#quickAddMedBtn", L.quickMed);
  setText("#quickAddStudyBtn", L.quickStudy);

  const bannerSpan = document.querySelector("#standaloneBanner span");
  if (bannerSpan) bannerSpan.innerHTML = L.bannerHtml;
  setText("#bannerGoSettingsBtn", L.bannerBtn);

  // KPI labels
  const kpiLabels = document.querySelectorAll(".kpi-card .kpi-label");
  if (kpiLabels[0]) kpiLabels[0].textContent = L.kpiDone;
  if (kpiLabels[1]) kpiLabels[1].textContent = L.kpiMeds;
  if (kpiLabels[2]) kpiLabels[2].textContent = L.kpiStudy;
  if (kpiLabels[3]) kpiLabels[3].textContent = L.kpiAdherence;
  const kpiSubs = document.querySelectorAll(".kpi-card .kpi-sub");
  if (kpiSubs[0]) kpiSubs[0].textContent = L.kpiMedsUnit;
  if (kpiSubs[1]) kpiSubs[1].textContent = L.kpiStudyUnit;
  if (kpiSubs[2]) kpiSubs[2].textContent = L.kpiAdherenceUnit;

  // Calendar controls
  setText("#calTodayBtn", L.calToday);
  setText(`.seg-btn[data-calmode="month"]`, L.calMonth);
  setText(`.seg-btn[data-calmode="week"]`, L.calWeek);
  const legends = document.querySelectorAll(".cal-legend .legend-item");
  ["medication", "study", "habit", "appointment", "other"].forEach((k, idx) => {
    if (legends[idx]) {
      const dot = legends[idx].querySelector("i");
      legends[idx].innerHTML = "";
      if (dot) legends[idx].appendChild(dot);
      legends[idx].appendChild(document.createTextNode(L.cats[k]));
    }
  });
  setText("#calPrevBtn", state.lang === "ar" ? "→" : "←");
  setText("#calNextBtn", state.lang === "ar" ? "←" : "→");

  // Medications / Study / All headers
  setText("#view-medications h2", L.medsHeading);
  setText("#view-medications .muted", L.medsSub);
  setText("#addMedFromViewBtn", L.addMedBtn);
  setText("#view-study h2", L.studyHeading);
  setText("#view-study .muted", L.studySub);
  setText("#addStudyFromViewBtn", L.addStudyBtn);
  const searchEl = document.getElementById("allSearchInput");
  if (searchEl) searchEl.placeholder = L.searchPlaceholder;
  const catSel = document.getElementById("allCategoryFilter");
  if (catSel) {
    catSel.options[0].textContent = L.allCategoriesOpt;
    catSel.options[1].textContent = `💊 ${L.cats.medication}`;
    catSel.options[2].textContent = `📚 ${L.cats.study}`;
    catSel.options[3].textContent = `✨ ${L.cats.habit}`;
    catSel.options[4].textContent = `📅 ${L.cats.appointment}`;
    catSel.options[5].textContent = `📌 ${L.cats.other}`;
  }
  setText("#clearSamplesBtn", L.clearSamplesBtn);
  setText("#addAllFromViewBtn", L.addGenericBtn);
  const ths = document.querySelectorAll(".notion-table th");
  [L.thStatus, L.thTitle, L.thCategory, L.thRecurrence, L.thTimes, L.thDetails, L.thActions].forEach((txt, i) => {
    if (ths[i]) ths[i].textContent = txt;
  });

  // Settings
  setText("#view-settings h2", L.settingsHeading);
  setText("#view-settings .muted", L.settingsSub);
  setText("#settingsForm button[type='submit']", L.saveSettingsBtn);
  const sLabels = document.querySelectorAll("#settingsForm .field label");
  [L.setBotName, L.setOwnerNick, L.setTimezone, L.setTone, L.setDelivery, L.setFollowUp, L.setUserId, L.setChannelId].forEach((txt, i) => {
    if (sLabels[i]) sLabels[i].textContent = txt;
  });
  const toneSel = document.getElementById("setTone");
  if (toneSel) {
    toneSel.options[0].textContent = L.setToneCaring;
    toneSel.options[1].textContent = L.setToneConcise;
  }
  const delSel = document.getElementById("setDeliveryMode");
  if (delSel) {
    delSel.options[0].textContent = L.setDeliveryDm;
    delSel.options[1].textContent = L.setDeliveryCh;
  }

  // Modal labels
  const recSel = document.getElementById("remRecurrence");
  if (recSel) {
    Object.entries(L.recOpts).forEach(([val, txt]) => {
      const opt = recSel.querySelector(`option[value="${val}"]`);
      if (opt) opt.textContent = txt;
    });
  }
  const catEmojis = { medication: "💊", study: "📚", habit: "✨", appointment: "📅", other: "📌" };
  document.querySelectorAll("#modalCategoryChips .cat-chip").forEach((b) => {
    b.textContent = `${catEmojis[b.dataset.cat]} ${L.cats[b.dataset.cat]}`;
  });
  document.querySelectorAll("#remDaysChips .day-chip").forEach((b) => {
    b.textContent = L.days[Number(b.dataset.day)];
  });
  setText("#addTimeRowBtn", L.addTimeBtn);
  setText("#deleteInModalBtn", L.deleteBtn);
  setText("#cancelModalBtn", L.cancelBtn);
  setText("#reminderForm button[type='submit']", L.saveBtn);
  setText("#addOnDayBtn", L.addOnDayBtn);
  const ml = (id, txt) => {
    const el = document.querySelector(`#${id}`)?.closest(".field")?.querySelector("label");
    if (el) el.textContent = txt;
  };
  ml("remTitle", L.lblTitle);
  ml("remDosage", L.lblDosage);
  ml("remSubject", L.lblSubject);
  ml("remDuration", L.lblDuration);
  ml("remRecurrence", L.lblRecurrence);
  ml("remStartDate", L.lblStartDate);
  ml("remIntervalDays", L.lblInterval);
  ml("remMonthDay", L.lblMonthDay);
  ml("remEndDate", L.lblEndDate);
  ml("remFollowUp", L.lblFollowUp);
  ml("remNotes", L.lblNotes);
  const timesLbl = document.querySelector("#remTimesList")?.closest(".field")?.querySelector(".label-row label");
  if (timesLbl) timesLbl.textContent = L.lblTimes;

  updateThemeButton(document.documentElement.getAttribute("data-theme") || "light");
  updateHeaderAndBot();
  renderCurrentView();
}

function toggleLanguage() {
  state.lang = state.lang === "ar" ? "en" : "ar";
  localStorage.setItem("vmw_lang", state.lang);
  applyLanguage();
}

function initTheme() {
  const saved = localStorage.getItem("vmw_theme") || "light";
  document.documentElement.setAttribute("data-theme", saved);
  updateThemeButton(saved);
}

function updateThemeButton(theme) {
  const L = t();
  document.getElementById("themeIcon").textContent = theme === "dark" ? "☀️" : "🌙";
  document.getElementById("themeLabel").textContent = theme === "dark" ? L.themeLight : L.themeDark;
}

/* ---------- Boot & Real-Time Sync ---------- */
function applyRoleUI() {
  const isUserOnly = state.role === "user";

  // Admin & preview see everything (messages + all schedules/tables + settings).
  // Regular user sees only personal planner tabs.
  document.querySelectorAll(".sidebar-nav .nav-item, .sidebar-nav .nav-group-label").forEach((el) => {
    const itemRole = el.dataset.role || "user";
    if (isUserOnly) {
      el.classList.toggle("admin-only-hidden", itemRole === "admin");
    } else {
      el.classList.remove("admin-only-hidden");
    }
  });

  document.getElementById("openNewModalBtn").classList.remove("admin-only-hidden");
  document.getElementById("quickAddMedBtn").classList.remove("admin-only-hidden");
  document.getElementById("quickAddStudyBtn").classList.remove("admin-only-hidden");

  if (isUserOnly && (state.view === "chat" || state.view === "settings")) {
    state.view = "today";
  }
}

async function checkAuth() {
  const auth = await api("/auth/me");
  const overlay = document.getElementById("authOverlay");
  const userPill = document.getElementById("authUserPill");
  const isEn = state.lang === "en";
  state.role = auth.role || "preview";

  if (auth.user) {
    userPill.style.display = "flex";
    document.getElementById("authUserAvatar").src = auth.user.avatar;
    document.getElementById("authUserName").textContent = auth.user.username;
    document.getElementById("logoutLink").textContent = isEn ? "Logout" : "خروج";
  } else {
    userPill.style.display = "none";
  }

  if (auth.authRequired && !auth.authenticated) {
    document.getElementById("authSubtitle").textContent = isEn
      ? "Access is restricted to the admin and authorized user only."
      : "تسجيل الدخول مقصور على الأدمن والمستخدم المصرح له فقط.";
    document.getElementById("discordLoginBtn").textContent = isEn
      ? "Login with Discord"
      : "تسجيل الدخول بحساب ديسكورد";
    overlay.style.display = "flex";
    return false;
  }

  overlay.style.display = "none";
  applyRoleUI();
  return true;
}

async function bootstrap() {
  initTheme();
  bindEvents();
  const ok = await checkAuth();
  if (!ok) return;

  const data = await api("/api/bootstrap");
  state.bot = data.bot;
  state.settings = data.settings;
  state.categories = data.categories;
  state.reminders = data.reminders;
  state.stats = data.stats;
  state.todayDate = data.now.dateStr;
  if (!state.calCursor) state.calCursor = data.now.dateStr;

  applyLanguage();
  switchView(state.view);
  await refreshAllViews();
  initSocket();
  updateClock();
  setInterval(updateClock, 30000);
}

function initSocket() {
  try {
    state.socket = io();
    state.socket.on("sync", async (msg) => {
      if (msg.bot) state.bot = msg.bot;
      if (msg.stats) state.stats = msg.stats;
      if (msg.event === "dm_new" || msg.event === "dm_updated") {
        if (state.view === "chat") await loadAndRenderChat(false);
        return;
      }
      if (msg.event === "presence_updated") {
        const convo = state.dms.find((c) => c.userId === msg.userId);
        if (convo && msg.presence) {
          convo.presence = msg.presence;
          if (state.view === "chat") renderActiveDmThread();
        }
        return;
      }
      if (msg.event === "notes_updated") {
        if (state.view === "notebook") await loadAndRenderNotebook();
        return;
      }
      if (msg.event === "music_updated") {
        if (msg.music?.error) {
          toast(`❌ ${msg.music.error}`);
        }
        if (msg.music?.players) {
          state.musicState.players = msg.music.players;
          if (state.view === "music") renderMusic();
        }
        return;
      }
      if (msg.event === "channel_new") {
        if (state.view === "chat" && state.chatMode === "channels" && state.activeChannelId === msg.channelId) {
          if (!state.channelMessages.some((x) => x.discordMessageId === msg.message?.discordMessageId)) {
            state.channelMessages.push(msg.message);
            renderActiveChannelThread();
          }
        }
        return;
      }
      if (msg.event === "channel_updated") {
        if (state.view === "chat" && state.chatMode === "channels" && state.activeChannelId === msg.channelId) {
          const m = state.channelMessages.find((x) => x.discordMessageId === msg.discordMessageId);
          if (m && msg.patch) {
            Object.assign(m, msg.patch);
            renderActiveChannelThread();
          }
        }
        return;
      }
      await fetchRemindersAndToday();
      updateHeaderAndBot();
      renderCurrentView();
    });
    state.socket.on("init", (msg) => {
      if (msg.bot) state.bot = msg.bot;
      if (msg.stats) state.stats = msg.stats;
      updateHeaderAndBot();
    });
  } catch (_) {}
}

function updateClock() {
  try {
    const tz = state.settings.timezone || "Africa/Cairo";
    const s = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());
    document.getElementById("todayClock").textContent = s;
  } catch (_) {}
}

function updateHeaderAndBot() {
  const L = t();
  document.getElementById("sidebarBotName").textContent = state.settings.botName || "PulseSchedule";
  document.getElementById("tzIndicator").textContent = state.settings.timezone || "Africa/Cairo";

  const pill = document.getElementById("botStatusPill");
  const statusText = document.getElementById("botStatusText");
  const banner = document.getElementById("standaloneBanner");

  if (state.bot && state.bot.online) {
    pill.classList.add("online");
    statusText.textContent = L.statusOnline(state.bot.guildCount);
    banner.style.display = "none";
  } else {
    pill.classList.remove("online");
    statusText.textContent = L.statusStandalone;
    banner.style.display = "flex";
  }

  const medsCount = state.reminders.filter((r) => r.category === "medication" && r.active !== false).length;
  document.getElementById("navMedsBadge").textContent = medsCount;
  document.getElementById("navTodayBadge").textContent = state.stats.pending ?? 0;

  if (state.view === "today") {
    const nick = state.settings.ownerNickname || "van";
    document.getElementById("pageTitle").textContent = L.greetingTitle(nick);
    document.getElementById("pageSubtitle").textContent = L.greetingSub(state.todayDate || "");
  } else if (L.views[state.view]) {
    document.getElementById("pageTitle").textContent = L.views[state.view].title;
    document.getElementById("pageSubtitle").textContent = L.views[state.view].subtitle;
  }
}

async function fetchRemindersAndToday() {
  const [rem, cal, st] = await Promise.all([
    api("/api/reminders"),
    api(`/api/calendar?start=${state.todayDate}&end=${state.todayDate}`),
    api("/api/status"),
  ]);
  state.reminders = rem;
  state.todayOccurrences = cal.occurrences || [];
  state.stats = st.stats || state.stats;
  state.bot = st.bot || state.bot;
}

async function refreshAllViews() {
  await fetchRemindersAndToday();
  updateHeaderAndBot();
  renderCurrentView();
}

function renderCurrentView() {
  if (!state.todayDate) return;
  if (state.view === "today") renderToday();
  if (state.view === "calendar") renderCalendar();
  if (state.view === "medications") renderMedications();
  if (state.view === "study") renderStudy();
  if (state.view === "all") renderAllTable();
  if (state.view === "notebook") loadAndRenderNotebook();
  if (state.view === "music") loadAndRenderMusic();
  if (state.view === "chat") loadAndRenderChat();
  if (state.view === "settings") fillSettingsForm();
}

/* ---------- View: Notebook ---------- */
async function loadAndRenderNotebook() {
  try {
    state.notes = await api("/api/notes");
  } catch (_) {
    state.notes = [];
  }
  renderNotebook();
}

function renderNotebook() {
  const isEn = state.lang === "en";
  const grid = document.getElementById("notesGrid");
  if (!grid) return;
  const q = (document.getElementById("noteSearchInput")?.value || "").trim().toLowerCase();
  const list = state.notes.filter((n) => {
    if (!q) return true;
    return (n.title || "").toLowerCase().includes(q) || (n.content || "").toLowerCase().includes(q);
  });

  if (list.length === 0) {
    grid.innerHTML = `<div class="empty-box" style="grid-column:1/-1">${isEn ? "No notes yet — click New Note above 📓" : "النوت بوك فاضي — اضغط ملاحظة جديدة 📓"}</div>`;
    return;
  }

  grid.innerHTML = list.map((n) => {
    const dt = n.updatedAt ? new Date(n.updatedAt).toLocaleDateString(isEn ? "en-US" : "ar-EG") : "";
    return `
      <div class="note-card nc-${esc(n.color || "strawberry")}" onclick="openEditNoteModal('${esc(n.id)}')">
        <div class="note-card-top">
          <div class="note-card-title">${n.pinned ? "📌 " : ""}${esc(n.title || (isEn ? "Untitled" : "بدون عنوان"))}</div>
          <button type="button" class="note-pin-btn" title="${isEn ? "Pin / Unpin" : "تثبيت"}" onclick="event.stopPropagation(); toggleNotePin('${esc(n.id)}', ${!n.pinned})">${n.pinned ? "📌" : "📍"}</button>
        </div>
        <div class="note-card-body">${esc(n.content || "")}</div>
        <div class="note-card-footer">
          <span>${esc(dt)}</span>
          <button type="button" class="note-pin-btn" title="${isEn ? "Delete" : "حذف"}" onclick="event.stopPropagation(); deleteNote('${esc(n.id)}')">🗑</button>
        </div>
      </div>
    `;
  }).join("");
}

function setNoteColor(color) {
  state.noteColor = color || "strawberry";
  document.querySelectorAll("#noteColorPicker .color-dot").forEach((b) => {
    b.classList.toggle("active", b.dataset.color === state.noteColor);
  });
}

function openNewNoteModal() {
  state.editingNoteId = null;
  document.getElementById("noteModalTitle").textContent = state.lang === "en" ? "New Note" : "ملاحظة جديدة";
  document.getElementById("noteId").value = "";
  document.getElementById("noteTitle").value = "";
  document.getElementById("noteContent").value = "";
  setNoteColor("strawberry");
  document.getElementById("deleteNoteModalBtn").style.display = "none";
  document.getElementById("noteModal").style.display = "flex";
}

window.openEditNoteModal = (id) => {
  const n = state.notes.find((x) => x.id === id);
  if (!n) return;
  state.editingNoteId = id;
  document.getElementById("noteModalTitle").textContent = state.lang === "en" ? "Edit Note" : "تعديل الملاحظة";
  document.getElementById("noteId").value = n.id;
  document.getElementById("noteTitle").value = n.title || "";
  document.getElementById("noteContent").value = n.content || "";
  setNoteColor(n.color || "strawberry");
  document.getElementById("deleteNoteModalBtn").style.display = "inline-flex";
  document.getElementById("noteModal").style.display = "flex";
};

window.toggleNotePin = async (id, pinned) => {
  try {
    await api(`/api/notes/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify({ pinned }) });
    await loadAndRenderNotebook();
  } catch (err) {
    toast(err.message);
  }
};

window.deleteNote = async (id) => {
  if (!confirm(state.lang === "en" ? "Delete this note?" : "حذف الملاحظة دي؟")) return;
  try {
    await api(`/api/notes/${encodeURIComponent(id)}`, { method: "DELETE" });
    document.getElementById("noteModal").style.display = "none";
    toast(t().toastDeleted);
    await loadAndRenderNotebook();
  } catch (err) {
    toast(err.message);
  }
};

/* ---------- View: Music ---------- */
async function loadAndRenderMusic() {
  try {
    state.musicState = await api("/api/music/state");
  } catch (_) {
    state.musicState = { voiceChannels: [], players: [] };
  }
  renderMusic();
}

function renderMusic() {
  const isEn = state.lang === "en";
  const vcSel = document.getElementById("musicVoiceSelect");
  const np = document.getElementById("musicNowPlaying");
  const qList = document.getElementById("musicQueueList");
  if (!vcSel || !np || !qList) return;

  const vcs = state.musicState.voiceChannels || [];
  const prevVal = vcSel.value;
  if (vcs.length === 0) {
    vcSel.innerHTML = `<option value="">${isEn ? "No voice channels found" : "لا توجد رومات صوتية"}</option>`;
  } else {
    vcSel.innerHTML = vcs
      .map((v) => `<option value="${esc(v.guildId)}|${esc(v.id)}">🔊 ${esc(v.name)} (${esc(v.guildName)})</option>`)
      .join("");
    if (prevVal && vcs.some((v) => `${v.guildId}|${v.id}` === prevVal)) vcSel.value = prevVal;
  }

  const player = (state.musicState.players || [])[0] || null;
  if (!player || !player.currentSong) {
    np.innerHTML = `<div class="empty-box">${isEn ? "🎵 Pick a voice channel, paste a song name or YouTube URL, and press Play!" : "🎵 اختار روم صوتي، اكتب اسم أغنية أو رابط يوتيوب واضغط تشغيل!"}</div>`;
    qList.innerHTML = `<div class="muted" style="text-align:center;padding:18px">${isEn ? "Queue is empty" : "قائمة الانتظار فاضية"}</div>`;
    return;
  }

  const s = player.currentSong;
  np.innerHTML = `
    <div class="music-hero">
      <img class="music-thumb" src="${esc(s.thumbnail || "/avatar.jpg")}" alt="" />
      <div style="min-width:0;flex:1">
        <div class="music-meta-title">${esc(s.title)}</div>
        <div class="music-meta-sub">${esc(s.author || "YouTube")} • ${esc(s.duration || "")} • 🔊 ${esc(player.voiceChannelName)}</div>
        <div class="music-controls-row" style="margin-top:12px">
          <button type="button" class="btn-primary" onclick="musicControl('${esc(player.guildId)}','toggle_pause')">${player.isPaused ? "▶ " + (isEn ? "Resume" : "استئناف") : "⏸ " + (isEn ? "Pause" : "إيقاف مؤقت")}</button>
          <button type="button" class="btn-secondary" onclick="musicControl('${esc(player.guildId)}','skip')">⏭ ${isEn ? "Skip" : "التالي"}</button>
          <button type="button" class="btn-secondary" onclick="musicControl('${esc(player.guildId)}','loop')">${player.isLooping ? "🔁 ON" : "🔁 OFF"}</button>
          <button type="button" class="btn-secondary danger-ghost" onclick="musicControl('${esc(player.guildId)}','stop')">⏹ ${isEn ? "Stop" : "إيقاف"}</button>
        </div>
      </div>
    </div>
    <div class="music-vol-row">
      <span>🔊 ${isEn ? "Volume" : "الصوت"}: <strong id="musicVolLabel">${player.volume}%</strong></span>
      <input type="range" min="0" max="150" value="${player.volume}" oninput="document.getElementById('musicVolLabel').textContent=this.value+'%'" onchange="musicControl('${esc(player.guildId)}','volume',Number(this.value))" />
    </div>
  `;

  if (!player.queue || player.queue.length === 0) {
    qList.innerHTML = `<div class="muted" style="text-align:center;padding:18px">${isEn ? "No upcoming songs" : "لا توجد أغاني تالية"}</div>`;
  } else {
    qList.innerHTML = player.queue.map((item, idx) => `
      <div class="queue-item">
        <img class="queue-item-thumb" src="${esc(item.thumbnail || "/avatar.jpg")}" alt="" />
        <div class="queue-item-info">
          <div class="queue-item-title">${idx + 1}. ${esc(item.title)}</div>
          <div class="muted" style="font-size:11px">${esc(item.duration || "")} • ${esc(item.author || "")}</div>
        </div>
        <button type="button" class="icon-btn mini" onclick="musicControl('${esc(player.guildId)}','remove',${idx})">✕</button>
      </div>
    `).join("");
  }
}

window.musicControl = async (guildId, action, value = null) => {
  try {
    await api("/api/music/control", {
      method: "POST",
      body: JSON.stringify({ guildId, action, value }),
    });
    await loadAndRenderMusic();
  } catch (err) {
    toast(err.message);
  }
};

function presenceLabel(status) {
  if (state.lang === "en") {
    return { online: "Online", idle: "Idle", dnd: "Do Not Disturb", offline: "Offline" }[status] || "Offline";
  }
  return { online: "متصل الآن", idle: "خامل (Idle)", dnd: "عدم إزعاج (DND)", offline: "غير متصل" }[status] || "غير متصل";
}

/* ---------- View: Admin Chat (DMs + Server Channels) ---------- */
async function loadAndRenderChat(syncFromDiscord = false) {
  document.querySelectorAll(".chat-mode-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.chatmode === state.chatMode);
  });
  const dmRow = document.getElementById("chatNewDmRow");
  if (dmRow) dmRow.style.display = state.chatMode === "dms" ? "flex" : "none";
  if (state.chatMode === "channels") {
    return loadAndRenderChannels();
  }
  const L = t();
  if (syncFromDiscord && state.activeDmUserId) {
    try {
      await api(`/api/dms/${encodeURIComponent(state.activeDmUserId)}/sync`, { method: "POST" });
    } catch (_) {}
  }
  try {
    state.dms = await api("/api/dms");
  } catch (err) {
    state.dms = [];
  }
  const listEl = document.getElementById("chatConvoList");
  if (!listEl) return;

  if (state.dms.length === 0) {
    listEl.innerHTML = `<div class="muted" style="text-align:center;padding:18px;font-size:12px">${L.chatEmpty}</div>`;
  } else {
    if (!state.activeDmUserId && state.dms[0]) {
      state.activeDmUserId = state.dms[0].userId;
    }
    listEl.innerHTML = state.dms.map((c) => {
      const last = (c.messages || [])[c.messages.length - 1];
      const previewText = last
        ? last.content || last.embed?.title || (last.attachments?.length ? "📷 Image / File" : "")
        : "";
      const pStatus = c.presence?.status || "offline";
      const avatarHtml = c.avatar
        ? `<img src="${esc(c.avatar)}" class="convo-avatar" alt="" />`
        : `<div class="convo-avatar">${esc((c.username || "?")[0]).toUpperCase()}</div>`;
      return `
        <div class="convo-item ${state.activeDmUserId === c.userId ? "active" : ""}" onclick="selectDm('${esc(c.userId)}')">
          <div class="convo-avatar-wrap">
            ${avatarHtml}
            <span class="discord-status-dot ${esc(pStatus)}" title="${esc(presenceLabel(pStatus))}"></span>
          </div>
          <div class="convo-meta">
            <div class="convo-name">${esc(c.username || c.userId)}</div>
            <div class="convo-preview">${esc(previewText)}</div>
          </div>
        </div>
      `;
    }).join("");
  }

  renderActiveDmThread();
}

window.selectDm = (userId) => {
  state.activeDmUserId = userId;
  document.getElementById("chatTargetIdInput").value = userId;
  loadAndRenderChat(true);
};

function renderActiveDmThread() {
  const L = t();
  const titleEl = document.getElementById("chatThreadTitle");
  const msgsEl = document.getElementById("chatMessages");
  if (!state.activeDmUserId) {
    titleEl.textContent = L.chatSelect;
    msgsEl.innerHTML = `<div class="empty-box">${L.chatSelect}</div>`;
    return;
  }
  const convo = state.dms.find((c) => c.userId === state.activeDmUserId);
  if (convo) {
    const pStatus = convo.presence?.status || "offline";
    const pActivity = convo.presence?.activity ? ` • ${esc(convo.presence.activity)}` : "";
    const av = convo.avatar
      ? `<img src="${esc(convo.avatar)}" class="convo-avatar" alt="" />`
      : `<div class="convo-avatar">${esc((convo.username || "?")[0]).toUpperCase()}</div>`;
    titleEl.innerHTML = `
      <div class="chat-header-user">
        <div class="convo-avatar-wrap">
          ${av}
          <span class="discord-status-dot ${esc(pStatus)}"></span>
        </div>
        <div class="chat-header-meta">
          <div class="chat-header-name">${esc(convo.username)} <span class="muted" style="font-weight:500;font-size:11.5px">(${esc(convo.userId)})</span></div>
          <div class="chat-header-status">
            <span class="inline-dot ${esc(pStatus)}"></span>
            <span>${esc(presenceLabel(pStatus))}${pActivity}</span>
          </div>
        </div>
      </div>
    `;
  } else {
    titleEl.textContent = state.activeDmUserId;
  }
  const msgs = convo?.messages || [];
  if (msgs.length === 0) {
    msgsEl.innerHTML = `<div class="muted" style="text-align:center;margin-top:32px">${L.chatNoMsgs}</div>`;
    return;
  }
  msgsEl.innerHTML = msgs.map((m) => {
    const timeStr = m.timestamp
      ? new Date(m.timestamp).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
      : "";
    const editedTag = m.editedAt ? (state.lang === "en" ? " • edited" : " • معدلة") : "";
    const deletedTag = m.deleted ? (state.lang === "en" ? " (deleted)" : " (محذوفة)") : "";

    const attHtml = (m.attachments || []).length
      ? `<div class="chat-bubble-attachments">${m.attachments.map((a) => {
          const isImg = (a.contentType || "").startsWith("image/") || /\.(png|jpe?g|gif|webp)(\?|$)/i.test(a.url);
          const isVid = (a.contentType || "").startsWith("video/") || /\.(mp4|webm|mov)(\?|$)/i.test(a.url);
          if (isImg) return `<a href="${esc(a.url)}" target="_blank" rel="noopener"><img src="${esc(a.url)}" class="chat-att-img" alt="${esc(a.name)}" /></a>`;
          if (isVid) return `<video src="${esc(a.url)}" class="chat-att-video" controls></video>`;
          return `<a href="${esc(a.url)}" target="_blank" rel="noopener" class="chat-att-link">📎 ${esc(a.name || "file")}</a>`;
        }).join("")}</div>`
      : "";

    const embedHtml = m.embed
      ? `<div class="chat-embed-card" style="${m.embed.color ? `border-inline-start-color:${esc(m.embed.color)}` : ""}">
          ${m.embed.title ? `<div class="chat-embed-title">${esc(m.embed.title)}</div>` : ""}
          ${m.embed.description ? `<div class="chat-embed-desc">${esc(m.embed.description)}</div>` : ""}
          ${(m.embed.fields || []).length ? `<div class="chat-embed-fields">${m.embed.fields.map((f) => `
            <div>
              <div class="chat-embed-field-name">${esc(f.name)}</div>
              <div class="chat-embed-field-val">${esc(f.value)}</div>
            </div>
          `).join("")}</div>` : ""}
        </div>`
      : "";

    let btnHtml = "";
    if (m.buttonAction === "done") btnHtml = `<div class="chat-btn-status">✅ ${state.lang === "en" ? "Marked Done" : "تم التسجيل / خدته"}</div>`;
    if (m.buttonAction === "snoozed") btnHtml = `<div class="chat-btn-status snoozed">⏰ ${state.lang === "en" ? "Snoozed 15m" : "تأجيل 15 دقيقة"}</div>`;
    if (m.buttonAction === "skipped") btnHtml = `<div class="chat-btn-status skipped">⏭️ ${state.lang === "en" ? "Skipped" : "تم التخطي"}</div>`;

    const rxHtml = (m.reactions || []).length
      ? `<div class="chat-reactions-row">${m.reactions.map((r) => `<span class="chat-reaction-pill">${esc(r.emoji)} ${r.count || 1}</span>`).join("")}</div>`
      : "";

    const quoteHtml = m.replyTo
      ? `<div class="chat-reply-quote">↩️ <strong>${esc(m.replyTo.author || "")}</strong>: ${esc(m.replyTo.content || "[attachment]")}</div>`
      : "";

    const replyBtnHtml = m.discordMessageId
      ? `<button type="button" class="bubble-reply-btn" onclick="startReply('${esc(m.discordMessageId)}', '${esc(m.direction === "out" ? (state.settings.botName || "Bot") : (convo?.username || "User"))}', '${esc((m.content || m.embed?.title || "[attachment]").slice(0, 60).replace(/'/g, ""))}')">↩️ ${state.lang === "en" ? "Reply" : "رد"}</button>`
      : "";

    const isPureGifUrl = /^https?:\/\/\S+\.gif(\?\S*)?$/i.test((m.content || "").trim());
    const contentHtml = isPureGifUrl
      ? `<a href="${esc(m.content.trim())}" target="_blank" rel="noopener"><img src="${esc(m.content.trim())}" class="chat-att-img" alt="GIF" /></a>`
      : m.content
        ? `<div>${esc(m.content)}${deletedTag}</div>`
        : m.deleted
          ? `<div>${deletedTag}</div>`
          : "";

    return `
      <div class="chat-bubble ${m.direction === "out" ? "out" : "in"} ${m.deleted ? "deleted" : ""}">
        ${quoteHtml}
        ${contentHtml}
        ${embedHtml}
        ${attHtml}
        ${btnHtml}
        ${rxHtml}
        <div class="chat-bubble-footer">
          <div class="chat-bubble-time">${esc(timeStr)}${editedTag}</div>
          ${replyBtnHtml}
        </div>
      </div>
    `;
  }).join("");
  msgsEl.scrollTop = msgsEl.scrollHeight;
}

/* ---------- UFOBOT Chat Features: Reply, Attachments, Ctrl+V, GIF Picker ---------- */
window.startReply = (id, author, content) => {
  state.chatReplyTo = { id, author, content };
  document.getElementById("replyPreviewText").textContent = `↩️ ${state.lang === "en" ? "Replying to" : "رد على"} ${author}: ${content}`;
  document.getElementById("replyPreviewBar").style.display = "flex";
  document.getElementById("chatComposeInput").focus();
};

function clearReply() {
  state.chatReplyTo = null;
  document.getElementById("replyPreviewBar").style.display = "none";
}

function setAttachmentFromFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    state.chatAttachment = {
      name: file.name || "pasted-image.png",
      contentType: file.type || "image/png",
      dataBase64: reader.result,
    };
    const bar = document.getElementById("attachmentPreviewBar");
    const img = document.getElementById("attachmentPreviewImg");
    const nameEl = document.getElementById("attachmentPreviewName");
    nameEl.textContent = state.chatAttachment.name;
    if ((file.type || "").startsWith("image/")) {
      img.src = reader.result;
      img.style.display = "block";
    } else {
      img.style.display = "none";
    }
    bar.style.display = "flex";
  };
  reader.readAsDataURL(file);
}

function clearAttachment() {
  state.chatAttachment = null;
  document.getElementById("chatFileInput").value = "";
  document.getElementById("attachmentPreviewBar").style.display = "none";
}

const GIF_CATEGORIES = [
  { label: "❤️ Love", q: "cute love" },
  { label: "🤗 Hug", q: "anime hug" },
  { label: "😂 Funny", q: "funny cat" },
  { label: "💊 Meds", q: "take medicine cute" },
  { label: "📚 Study", q: "anime study" },
  { label: "👍 OK", q: "thumbs up" },
];

async function renderGifPicker(query = "") {
  const grid = document.getElementById("gifGrid");
  document.querySelectorAll(".gif-tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.giftab === state.gifTab));

  if (state.gifTab === "categories" && !query) {
    grid.innerHTML = GIF_CATEGORIES.map((c) => `
      <div class="gif-tile gif-cat-tile" onclick="searchGifCategory('${esc(c.q)}')">${esc(c.label)}</div>
    `).join("");
    return;
  }

  if (state.gifTab === "favorites" && !query) {
    if (!state.gifFavs.length) {
      grid.innerHTML = `<div class="muted" style="grid-column:span 2;text-align:center;padding:24px">${state.lang === "en" ? "No favorite GIFs yet" : "لا توجد GIFs في المفضلة بعد"}</div>`;
      return;
    }
    renderGifItems(state.gifFavs);
    return;
  }

  grid.innerHTML = `<div class="muted" style="grid-column:span 2;text-align:center;padding:24px">${state.lang === "en" ? "Loading GIFs..." : "جاري تحميل GIFs..."}</div>`;
  try {
    const url = query
      ? `/api/gifs?q=${encodeURIComponent(query)}`
      : `/api/gifs?trending=1`;
    const items = await api(url);
    renderGifItems(items);
  } catch (err) {
    grid.innerHTML = `<div class="muted" style="grid-column:span 2;text-align:center;padding:24px">${esc(err.message)}</div>`;
  }
}

function renderGifItems(items) {
  const grid = document.getElementById("gifGrid");
  grid.innerHTML = items.map((g) => {
    const isFav = state.gifFavs.some((f) => f.url === g.url);
    return `
      <div class="gif-tile">
        <img src="${esc(g.preview || g.url)}" alt="${esc(g.title || "GIF")}" onclick="sendGifUrl('${esc(g.url)}')" />
        <button type="button" class="gif-fav-btn" onclick="event.stopPropagation(); toggleGifFav('${esc(g.url)}', '${esc(g.preview || g.url)}', '${esc(g.title || "GIF")}')">${isFav ? "⭐" : "☆"}</button>
      </div>
    `;
  }).join("");
}

window.searchGifCategory = (q) => {
  state.gifTab = "trending";
  document.getElementById("gifSearchInput").value = q;
  renderGifPicker(q);
};

window.toggleGifFav = (url, preview, title) => {
  const exists = state.gifFavs.some((f) => f.url === url);
  if (exists) state.gifFavs = state.gifFavs.filter((f) => f.url !== url);
  else state.gifFavs.unshift({ url, preview, title });
  localStorage.setItem("vmw_fav_gifs", JSON.stringify(state.gifFavs.slice(0, 40)));
  renderGifPicker(document.getElementById("gifSearchInput").value.trim());
};

async function loadAndRenderChannels() {
  const listEl = document.getElementById("chatConvoList");
  if (!listEl) return;
  try {
    state.channels = await api("/api/channels");
  } catch (_) {
    state.channels = [];
  }
  if (state.channels.length === 0) {
    listEl.innerHTML = `<div class="muted" style="text-align:center;padding:18px;font-size:12px">${state.lang === "en" ? "No server channels found" : "لا توجد قنوات سيرفر"}</div>`;
    document.getElementById("chatThreadTitle").textContent = state.lang === "en" ? "No channels" : "لا توجد قنوات";
    document.getElementById("chatMessages").innerHTML = "";
    return;
  }
  if (!state.activeChannelId || !state.channels.some((c) => c.id === state.activeChannelId)) {
    state.activeChannelId = state.channels[0].id;
  }
  listEl.innerHTML = state.channels.map((ch) => `
    <div class="convo-item ${state.activeChannelId === ch.id ? "active" : ""}" onclick="selectChannel('${esc(ch.id)}')">
      <div class="convo-avatar">#</div>
      <div class="convo-meta">
        <div class="convo-name">${esc(ch.name)}</div>
        <div class="convo-preview">${esc(ch.parentName || ch.guildName)}</div>
      </div>
    </div>
  `).join("");
  await fetchChannelMessages(state.activeChannelId);
}

window.selectChannel = async (channelId) => {
  state.activeChannelId = channelId;
  await loadAndRenderChannels();
};

async function fetchChannelMessages(channelId) {
  try {
    state.channelMessages = await api(`/api/channels/${encodeURIComponent(channelId)}/messages`);
  } catch (_) {
    state.channelMessages = [];
  }
  renderActiveChannelThread();
}

function renderActiveChannelThread() {
  const titleEl = document.getElementById("chatThreadTitle");
  const msgsEl = document.getElementById("chatMessages");
  const ch = state.channels.find((c) => c.id === state.activeChannelId);
  titleEl.textContent = ch ? `# ${ch.name} — ${ch.guildName}` : (state.lang === "en" ? "Select a channel" : "اختر قناة");
  const msgs = state.channelMessages || [];
  if (msgs.length === 0) {
    msgsEl.innerHTML = `<div class="muted" style="text-align:center;margin-top:32px">${state.lang === "en" ? "No messages yet" : "لا توجد رسائل بعد"}</div>`;
    return;
  }
  msgsEl.innerHTML = msgs.map((m) => renderRichBubble(m, m.author || "User")).join("");
  msgsEl.scrollTop = msgsEl.scrollHeight;
}

function renderRichBubble(m, authorName) {
  const timeStr = m.timestamp
    ? new Date(m.timestamp).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
    : "";
  const editedTag = m.editedAt ? (state.lang === "en" ? " • edited" : " • معدلة") : "";
  const deletedTag = m.deleted ? (state.lang === "en" ? " (deleted)" : " (محذوفة)") : "";
  const attHtml = (m.attachments || []).length
    ? `<div class="chat-bubble-attachments">${m.attachments.map((a) => {
        const isImg = (a.contentType || "").startsWith("image/") || /\.(png|jpe?g|gif|webp)(\?|$)/i.test(a.url);
        const isVid = (a.contentType || "").startsWith("video/") || /\.(mp4|webm|mov)(\?|$)/i.test(a.url);
        if (isImg) return `<a href="${esc(a.url)}" target="_blank" rel="noopener"><img src="${esc(a.url)}" class="chat-att-img" alt="${esc(a.name)}" /></a>`;
        if (isVid) return `<video src="${esc(a.url)}" class="chat-att-video" controls></video>`;
        return `<a href="${esc(a.url)}" target="_blank" rel="noopener" class="chat-att-link">📎 ${esc(a.name || "file")}</a>`;
      }).join("")}</div>`
    : "";
  const embedHtml = m.embed
    ? `<div class="chat-embed-card" style="${m.embed.color ? `border-inline-start-color:${esc(m.embed.color)}` : ""}">
        ${m.embed.title ? `<div class="chat-embed-title">${esc(m.embed.title)}</div>` : ""}
        ${m.embed.description ? `<div class="chat-embed-desc">${esc(m.embed.description)}</div>` : ""}
        ${(m.embed.fields || []).length ? `<div class="chat-embed-fields">${m.embed.fields.map((f) => `
          <div><div class="chat-embed-field-name">${esc(f.name)}</div><div class="chat-embed-field-val">${esc(f.value)}</div></div>
        `).join("")}</div>` : ""}
      </div>`
    : "";
  const rxHtml = (m.reactions || []).length
    ? `<div class="chat-reactions-row">${m.reactions.map((r) => `<span class="chat-reaction-pill">${esc(r.emoji)} ${r.count || 1}</span>`).join("")}</div>`
    : "";
  const quoteHtml = m.replyTo
    ? `<div class="chat-reply-quote">↩️ <strong>${esc(m.replyTo.author || "")}</strong>: ${esc(m.replyTo.content || "[attachment]")}</div>`
    : "";
  const isPureGifUrl = /^https?:\/\/\S+\.gif(\?\S*)?$/i.test((m.content || "").trim());
  const contentHtml = isPureGifUrl
    ? `<a href="${esc(m.content.trim())}" target="_blank" rel="noopener"><img src="${esc(m.content.trim())}" class="chat-att-img" alt="GIF" /></a>`
    : m.content
      ? `<div>${esc(m.content)}${deletedTag}</div>`
      : m.deleted ? `<div>${deletedTag}</div>` : "";
  const replyBtnHtml = m.discordMessageId
    ? `<button type="button" class="bubble-reply-btn" onclick="startReply('${esc(m.discordMessageId)}', '${esc(authorName.replace(/'/g, ""))}', '${esc((m.content || m.embed?.title || "[attachment]").slice(0, 60).replace(/'/g, ""))}')">↩️ ${state.lang === "en" ? "Reply" : "رد"}</button>`
    : "";
  return `
    <div class="chat-bubble ${m.direction === "out" ? "out" : "in"} ${m.deleted ? "deleted" : ""}">
      ${m.direction === "in" && m.author ? `<div class="msg-author-label">${esc(m.author)}</div>` : ""}
      ${quoteHtml}
      ${contentHtml}
      ${embedHtml}
      ${attHtml}
      ${rxHtml}
      <div class="chat-bubble-footer">
        <div class="chat-bubble-time">${esc(timeStr)}${editedTag}</div>
        ${replyBtnHtml}
      </div>
    </div>
  `;
}

window.sendGifUrl = async (url) => {
  const isCh = state.chatMode === "channels";
  const targetId = isCh
    ? state.activeChannelId
    : (state.activeDmUserId || document.getElementById("chatTargetIdInput").value || "").trim();
  if (!targetId) {
    toast(state.lang === "en" ? "Select a chat or channel first" : "اختر محادثة أو قناة أولاً");
    return;
  }
  document.getElementById("gifPickerPopover").style.display = "none";
  try {
    const endpoint = isCh ? `/api/channels/${encodeURIComponent(targetId)}/send` : "/api/dms/send";
    const body = isCh
      ? { content: url, replyToMessageId: state.chatReplyTo?.id || null }
      : { userId: targetId, content: url, replyToMessageId: state.chatReplyTo?.id || null, replyToMeta: state.chatReplyTo || null };
    await api(endpoint, { method: "POST", body: JSON.stringify(body) });
    clearReply();
    toast(t().chatSent);
    await loadAndRenderChat(false);
  } catch (err) {
    toast(err.message);
  }
};

function switchView(view) {
  state.view = view;
  document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${view}`));
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarBackdrop").classList.remove("open");
  updateHeaderAndBot();
  renderCurrentView();
}

/* ---------- View 1: Today ---------- */
function renderToday() {
  const L = t();
  const s = state.stats;
  document.getElementById("kpiDoneRatio").textContent = `${s.done ?? 0}/${s.total ?? 0}`;
  document.getElementById("kpiPercent").textContent = `${s.completionPercent ?? 0}%`;
  document.getElementById("kpiProgressFill").style.width = `${s.completionPercent ?? 0}%`;
  document.getElementById("kpiMedsRatio").textContent = `${s.medsDone ?? 0}/${s.medsTotal ?? 0}`;
  document.getElementById("kpiStudyRatio").textContent = `${s.studyDone ?? 0}/${s.studyTotal ?? 0}`;
  document.getElementById("kpiAdherence").textContent = `${s.adherencePercent ?? 100}%`;

  const container = document.getElementById("todayGroups");
  const items = state.todayOccurrences;

  if (items.length === 0) {
    container.innerHTML = `<div class="empty-box">${L.emptyToday}</div>`;
    return;
  }

  const morning = items.filter((i) => i.time < "12:00");
  const afternoon = items.filter((i) => i.time >= "12:00" && i.time < "18:00");
  const evening = items.filter((i) => i.time >= "18:00");

  const groups = [
    { label: L.groupMorning, list: morning },
    { label: L.groupAfternoon, list: afternoon },
    { label: L.groupEvening, list: evening },
  ].filter((g) => g.list.length > 0);

  container.innerHTML = groups
    .map((g) => {
      const doneCount = g.list.filter((x) => x.status === "done").length;
      return `
        <div class="agenda-group">
          <div class="agenda-group-header">
            <span>${g.label}</span>
            <span class="muted">${L.completedOf(doneCount, g.list.length)}</span>
          </div>
          ${g.list.map(renderAgendaItem).join("")}
        </div>
      `;
    })
    .join("");
}

function renderAgendaItem(item) {
  const L = t();
  const emoji = (state.categories[item.category] || {}).emoji || "📌";
  const catLabel = L.cats[item.category] || L.cats.other;
  const isDone = item.status === "done";
  const isSkipped = item.status === "skipped";
  const nextStatus = isDone ? "pending" : "done";
  const recLabel = L.recLabel({
    recurrence: item.recurrence,
    startDate: item.date,
    intervalDays: item.intervalDays,
    daysOfWeek: item.daysOfWeek,
    monthDay: item.monthDay,
  });
  const details = [
    item.dosage ? `💊 ${esc(item.dosage)}` : "",
    item.subject ? `📖 ${esc(item.subject)}${item.durationMinutes ? ` (${item.durationMinutes}${L.minShort})` : ""}` : "",
    item.notes ? esc(item.notes) : "",
    `🔁 ${esc(item.recurrenceLabel && state.lang === "ar" ? item.recurrenceLabel : recLabel)}`,
  ].filter(Boolean).join(" • ");

  return `
    <div class="agenda-item ${isDone ? "done" : ""}">
      <button class="check-btn ${isDone ? "checked" : isSkipped ? "skipped" : ""}"
        onclick="toggleOccurrence('${esc(item.occKey)}', '${nextStatus}')">
        ${isDone ? "✓" : isSkipped ? "−" : ""}
      </button>
      <div class="agenda-time">${esc(fmtTime12(item.time))}</div>
      <div class="agenda-body">
        <div class="agenda-title">${esc(item.title)}</div>
        ${details ? `<div class="agenda-meta">${details}</div>` : ""}
      </div>
      <span class="cat-pill cat-${esc(item.category)}">${emoji} ${esc(catLabel)}</span>
      <div class="agenda-actions">
        <button class="icon-btn" title="${L.skipTitle}" onclick="toggleOccurrence('${esc(item.occKey)}', '${isSkipped ? "pending" : "skipped"}')">⏭</button>
        <button class="icon-btn" title="${L.editTitle}" onclick="openEditModal('${esc(item.reminderId)}')">✎</button>
      </div>
    </div>
  `;
}

window.toggleOccurrence = async (occKey, status) => {
  try {
    await api("/api/occurrences/status", {
      method: "POST",
      body: JSON.stringify({ occKey, status }),
    });
    if (status === "done") toast(t().doneToast);
    await refreshAllViews();
    if (state.dayModalDate) openDayModal(state.dayModalDate);
  } catch (err) {
    toast(err.message);
  }
};

/* ---------- View 2: Calendar ---------- */
async function renderCalendar() {
  const L = t();
  const mount = document.getElementById("calendarMount");
  document.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.calmode === state.calMode));

  if (state.calMode === "month") {
    const dt = parseDate(state.calCursor);
    const year = dt.getUTCFullYear();
    const month = dt.getUTCMonth();
    document.getElementById("calHeading").textContent = `${L.months[month]} ${year}`;

    const firstOfMonth = fmtDate(new Date(Date.UTC(year, month, 1)));
    const gridStart = startOfWeekSat(firstOfMonth);
    const gridEnd = addDays(gridStart, 41);

    const res = await api(`/api/calendar?start=${gridStart}&end=${gridEnd}`);
    const byDate = {};
    for (const occ of res.occurrences || []) (byDate[occ.date] ||= []).push(occ);

    const headers = WEEK_ORDER.map((d) => `<div class="cal-dow-header">${L.days[d]}</div>`).join("");
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const dateStr = addDays(gridStart, i);
      const cellDt = parseDate(dateStr);
      const isOtherMonth = cellDt.getUTCMonth() !== month;
      const isToday = dateStr === state.todayDate;
      const evs = byDate[dateStr] || [];
      const shown = evs.slice(0, 3);
      const extra = evs.length - shown.length;

      cells.push(`
        <div class="cal-cell ${isOtherMonth ? "other-month" : ""} ${isToday ? "is-today" : ""}" onclick="openDayModal('${dateStr}')">
          <div class="cal-cell-num">${cellDt.getUTCDate()}</div>
          ${shown.map((e) => {
            const emoji = (state.categories[e.category] || {}).emoji || "📌";
            return `<div class="cal-ev cat-${esc(e.category)} ${e.status === "done" ? "done" : ""}">${emoji} ${esc(fmtTime12(e.time))} ${esc(e.title)}</div>`;
          }).join("")}
          ${extra > 0 ? `<div class="cal-more">${L.calMore(extra)}</div>` : ""}
        </div>
      `);
    }
    mount.innerHTML = `<div class="cal-month-grid">${headers}${cells.join("")}</div>`;
  } else {
    const weekStart = startOfWeekSat(state.calCursor);
    const weekEnd = addDays(weekStart, 6);
    document.getElementById("calHeading").textContent = state.lang === "ar" ? `${weekStart} ← ${weekEnd}` : `${weekStart} → ${weekEnd}`;

    const res = await api(`/api/calendar?start=${weekStart}&end=${weekEnd}`);
    const byDate = {};
    for (const occ of res.occurrences || []) (byDate[occ.date] ||= []).push(occ);

    const cols = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(weekStart, i);
      const dt = parseDate(d);
      const isToday = d === state.todayDate;
      const evs = byDate[d] || [];
      cols.push(`
        <div class="week-col ${isToday ? "is-today" : ""}">
          <div class="week-col-header" style="cursor:pointer" onclick="openDayModal('${d}')">
            <div class="week-col-day">${L.days[dt.getUTCDay()]}</div>
            <div class="week-col-date">${dt.getUTCDate()}</div>
          </div>
          <div class="week-col-body">
            ${evs.length === 0 ? `<div class="muted" style="text-align:center;font-size:12px;margin-top:16px">${L.calEmpty}</div>` : ""}
            ${evs.map((e) => {
              const emoji = (state.categories[e.category] || {}).emoji || "📌";
              return `
                <div class="week-event-card cat-${esc(e.category)} ${e.status === "done" ? "done" : ""}"
                  onclick="toggleOccurrence('${esc(e.occKey)}', '${e.status === "done" ? "pending" : "done"}')">
                  <div style="font-family:Inter,sans-serif;font-weight:700;font-size:11px">${esc(fmtTime12(e.time))} ${e.status === "done" ? "✅" : ""}</div>
                  <div style="font-weight:700">${emoji} ${esc(e.title)}</div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `);
    }
    mount.innerHTML = `<div class="cal-week-grid">${cols.join("")}</div>`;
  }
}

window.openDayModal = async (dateStr) => {
  const L = t();
  state.dayModalDate = dateStr;
  const dt = parseDate(dateStr);
  document.getElementById("dayModalTitle").textContent = `${L.days[dt.getUTCDay()]} — ${dateStr}`;
  const res = await api(`/api/calendar?start=${dateStr}&end=${dateStr}`);
  const body = document.getElementById("dayModalBody");
  const list = res.occurrences || [];
  body.innerHTML = list.length === 0
    ? `<div class="empty-box">${L.dayEmpty}</div>`
    : `<div class="agenda-group">${list.map(renderAgendaItem).join("")}</div>`;
  document.getElementById("dayModal").style.display = "flex";
};

/* ---------- View 3: Medications ---------- */
function renderMedications() {
  const L = t();
  const meds = state.reminders.filter((r) => r.category === "medication");
  const grid = document.getElementById("medicationsGrid");
  if (meds.length === 0) {
    grid.innerHTML = `<div class="empty-box">${L.emptyMeds}</div>`;
    return;
  }

  grid.innerHTML = meds.map((m) => `
    <div class="med-card" style="${m.active === false ? "opacity:0.55" : ""}">
      <div class="med-card-top">
        <div>
          <div class="med-card-title">💊 ${esc(m.title)}</div>
          ${m.dosage ? `<div class="med-dosage">${esc(m.dosage)}</div>` : ""}
        </div>
        <label class="switch" title="${L.toggleTitle}">
          <input type="checkbox" ${m.active !== false ? "checked" : ""} onchange="toggleReminderActive('${esc(m.id)}', this.checked)" />
          <span class="slider"></span>
        </label>
      </div>
      <div><span class="cat-pill cat-medication">🔁 ${esc(L.recLabel(m))}</span></div>
      <div class="times-chips">
        ${(m.times || []).map((tm) => `<span class="time-chip">⏰ ${esc(fmtTime12(tm))}</span>`).join("")}
      </div>
      ${m.notes ? `<div class="muted">${esc(m.notes)}</div>` : ""}
      <div class="med-card-footer">
        <button class="link-btn" onclick="testNotify('${esc(m.id)}')">${L.testNotifyBtn}</button>
        <div style="display:flex;gap:6px">
          <button class="icon-btn" onclick="openEditModal('${esc(m.id)}')" title="${L.editTitle}">✎</button>
          <button class="icon-btn" onclick="deleteReminder('${esc(m.id)}')" title="${L.deleteTitle}">🗑</button>
        </div>
      </div>
    </div>
  `).join("");
}

/* ---------- View 4: Study Weekly Grid ---------- */
async function renderStudy() {
  const L = t();
  const weekStart = startOfWeekSat(state.todayDate);
  const weekEnd = addDays(weekStart, 6);
  const res = await api(`/api/calendar?start=${weekStart}&end=${weekEnd}`);
  const studyItems = (res.occurrences || []).filter((o) => o.category === "study");

  const byDate = {};
  for (const it of studyItems) (byDate[it.date] ||= []).push(it);

  const grid = document.getElementById("studyWeekGrid");
  const cols = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(weekStart, i);
    const dt = parseDate(d);
    const isToday = d === state.todayDate;
    const evs = byDate[d] || [];
    cols.push(`
      <div class="week-col ${isToday ? "is-today" : ""}">
        <div class="week-col-header">
          <div class="week-col-day">${L.days[dt.getUTCDay()]}</div>
          <div class="week-col-date">${dt.getUTCDate()}</div>
        </div>
        <div class="week-col-body">
          ${evs.length === 0 ? `<div class="muted" style="text-align:center;font-size:12px;margin-top:16px">${L.restLabel}</div>` : ""}
          ${evs.map((e) => `
            <div class="week-event-card cat-study ${e.status === "done" ? "done" : ""}" onclick="openEditModal('${esc(e.reminderId)}')">
              <div style="font-family:Inter,sans-serif;font-weight:700;font-size:11px">⏰ ${esc(fmtTime12(e.time))}${e.durationMinutes ? ` • ${e.durationMinutes}${L.minShort}` : ""}</div>
              <div style="font-weight:800">${esc(e.subject || L.cats.study)}</div>
              <div style="font-size:11.5px;opacity:0.85">${esc(e.title)}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `);
  }
  grid.innerHTML = cols.join("");
}

/* ---------- View 5: All Reminders ---------- */
function renderAllTable() {
  const L = t();
  const q = document.getElementById("allSearchInput").value.trim().toLowerCase();
  const catFilter = document.getElementById("allCategoryFilter").value;

  const list = state.reminders.filter((r) => {
    if (catFilter !== "all" && r.category !== catFilter) return false;
    if (!q) return true;
    return (
      r.title.toLowerCase().includes(q) ||
      (r.notes || "").toLowerCase().includes(q) ||
      (r.dosage || "").toLowerCase().includes(q) ||
      (r.subject || "").toLowerCase().includes(q)
    );
  });

  const tbody = document.getElementById("allTableBody");
  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--text-muted)">${L.noMatches}</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map((r) => {
    const emoji = (state.categories[r.category] || {}).emoji || "📌";
    const extra = r.dosage || (r.subject ? `${r.subject}${r.durationMinutes ? ` (${r.durationMinutes}${L.minShort})` : ""}` : "") || r.notes || "—";
    return `
      <tr>
        <td>
          <label class="switch">
            <input type="checkbox" ${r.active !== false ? "checked" : ""} onchange="toggleReminderActive('${esc(r.id)}', this.checked)" />
            <span class="slider"></span>
          </label>
        </td>
        <td style="font-weight:700">${esc(r.title)}</td>
        <td><span class="cat-pill cat-${esc(r.category)}">${emoji} ${esc(L.cats[r.category] || L.cats.other)}</span></td>
        <td>${esc(L.recLabel(r))}</td>
        <td><div class="times-chips">${(r.times || []).map((tm) => `<span class="time-chip">${esc(fmtTime12(tm))}</span>`).join("")}</div></td>
        <td class="muted">${esc(extra)}</td>
        <td>
          <div style="display:flex;gap:4px">
            <button class="icon-btn" title="${L.testTitle}" onclick="testNotify('${esc(r.id)}')">🔔</button>
            <button class="icon-btn" title="${L.editTitle}" onclick="openEditModal('${esc(r.id)}')">✎</button>
            <button class="icon-btn" title="${L.deleteTitle}" onclick="deleteReminder('${esc(r.id)}')">🗑</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

/* ---------- View 6: Settings ---------- */
function fillSettingsForm() {
  const s = state.settings;
  document.getElementById("setBotName").value = s.botName || "PulseSchedule";
  document.getElementById("setOwnerNick").value = s.ownerNickname || "van";
  document.getElementById("setTimezone").value = s.timezone || "Africa/Cairo";
  document.getElementById("setTone").value = s.tone || "caring";
  document.getElementById("setDeliveryMode").value = s.defaultDeliveryMode || "dm";
  document.getElementById("setFollowUp").value = s.defaultFollowUpMinutes ?? 15;
  document.getElementById("setTargetUserId").value = s.targetUserId || "";
  document.getElementById("setTargetChannelId").value = s.targetChannelId || "";
}

/* ---------- Reminder CRUD ---------- */
window.toggleReminderActive = async (id, active) => {
  try {
    await api(`/api/reminders/${id}`, { method: "PUT", body: JSON.stringify({ active }) });
    toast(active ? t().toastActive : t().toastPaused);
    await refreshAllViews();
  } catch (err) {
    toast(err.message);
  }
};

window.deleteReminder = async (id) => {
  if (!confirm(t().confirmDelete)) return;
  try {
    await api(`/api/reminders/${id}`, { method: "DELETE" });
    toast(t().toastDeleted);
    document.getElementById("reminderModal").style.display = "none";
    await refreshAllViews();
  } catch (err) {
    toast(err.message);
  }
};

window.testNotify = async (id) => {
  try {
    await api(`/api/reminders/${id}/test-notify`, { method: "POST" });
    toast(t().toastTest);
  } catch (err) {
    toast(err.message);
  }
};

/* ---------- Modal ---------- */
function setModalCategory(cat) {
  state.modalCategory = cat;
  document.querySelectorAll("#modalCategoryChips .cat-chip").forEach((b) => b.classList.toggle("active", b.dataset.cat === cat));
  document.getElementById("dosageField").style.display = cat === "medication" ? "flex" : "none";
  document.getElementById("studyFields").style.display = cat === "study" ? "grid" : "none";
}

function updateRecurrenceFields() {
  const rec = document.getElementById("remRecurrence").value;
  document.getElementById("intervalField").style.display = rec === "every_n_days" ? "flex" : "none";
  document.getElementById("daysPickerField").style.display = rec === "specific_days" || rec === "weekly" ? "flex" : "none";
  document.getElementById("monthDayField").style.display = rec === "monthly" ? "flex" : "none";
}

function to12Parts(hhmm = "09:00") {
  const [hs, ms] = String(hhmm || "09:00").split(":");
  let h = parseInt(hs, 10);
  if (Number.isNaN(h)) h = 9;
  const m = String(parseInt(ms, 10) || 0).padStart(2, "0");
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { h12, m, period };
}

function to24String(h12, m, period) {
  let h = parseInt(h12, 10) || 12;
  if (period === "AM") h = h === 12 ? 0 : h;
  else h = h === 12 ? 12 : h + 12;
  return `${String(h).padStart(2, "0")}:${String(parseInt(m, 10) || 0).padStart(2, "0")}`;
}

function renderTimeRows(times = ["09:00"]) {
  const list = document.getElementById("remTimesList");
  const presetHtml = `
    <div class="time-presets">
      ${["08:00", "12:00", "14:00", "17:00", "19:00", "22:00"].map((p) =>
        `<button type="button" class="time-preset-pill" onclick="applyTimePreset('${p}')">${fmtTime12(p)}</button>`
      ).join("")}
    </div>
  `;
  list.innerHTML = times.map((tm, idx) => {
    const { h12, m, period } = to12Parts(tm);
    const hoursOpts = Array.from({ length: 12 }, (_, i) => i + 1)
      .map((hr) => `<option value="${hr}" ${hr === h12 ? "selected" : ""}>${hr}</option>`)
      .join("");
    const baseMins = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];
    if (!baseMins.includes(m)) baseMins.push(m);
    baseMins.sort();
    const minOpts = baseMins
      .map((mn) => `<option value="${mn}" ${mn === m ? "selected" : ""}>${mn}</option>`)
      .join("");
    return `
      <div class="time-row" data-period="${period}">
        <select class="input time-select rem-hour-sel" aria-label="Hour">${hoursOpts}</select>
        <span class="time-colon">:</span>
        <select class="input time-select rem-min-sel" aria-label="Minute">${minOpts}</select>
        <div class="ampm-toggle">
          <button type="button" class="ampm-btn ${period === "AM" ? "active" : ""}" onclick="setRowPeriod(this, 'AM')">AM</button>
          <button type="button" class="ampm-btn ${period === "PM" ? "active" : ""}" onclick="setRowPeriod(this, 'PM')">PM</button>
        </div>
        ${times.length > 1 ? `<button type="button" class="icon-btn mini" onclick="removeTimeRow(${idx})" title="Remove">✕</button>` : ""}
      </div>
    `;
  }).join("") + presetHtml;
}

window.setRowPeriod = (btn, period) => {
  const row = btn.closest(".time-row");
  if (!row) return;
  row.dataset.period = period;
  row.querySelectorAll(".ampm-btn").forEach((b) => {
    b.classList.toggle("active", b.textContent.trim() === period);
  });
};

window.applyTimePreset = (hhmm) => {
  const times = getCurrentTimeRows();
  if (times.length === 0) renderTimeRows([hhmm]);
  else {
    times[times.length - 1] = hhmm;
    renderTimeRows(times);
  }
};

function getCurrentTimeRows() {
  return [...document.querySelectorAll("#remTimesList .time-row")].map((row) => {
    const h12 = row.querySelector(".rem-hour-sel")?.value || "9";
    const m = row.querySelector(".rem-min-sel")?.value || "00";
    const period = row.dataset.period || "AM";
    return to24String(h12, m, period);
  });
}

window.removeTimeRow = (idx) => {
  const times = getCurrentTimeRows();
  times.splice(idx, 1);
  renderTimeRows(times.length ? times : ["09:00"]);
};

function openNewModal(defaultCat = "medication", defaultDate = null) {
  state.editingId = null;
  document.getElementById("modalTitle").textContent = t().modalNewTitle;
  document.getElementById("remId").value = "";
  document.getElementById("remTitle").value = "";
  document.getElementById("remDosage").value = "";
  document.getElementById("remSubject").value = "";
  document.getElementById("remDuration").value = "60";
  document.getElementById("remRecurrence").value = defaultCat === "study" ? "specific_days" : "daily";
  document.getElementById("remStartDate").value = defaultDate || state.todayDate;
  document.getElementById("remEndDate").value = "";
  document.getElementById("remIntervalDays").value = "3";
  document.getElementById("remMonthDay").value = "1";
  document.getElementById("remFollowUp").value = state.settings.defaultFollowUpMinutes ?? 15;
  document.getElementById("remNotes").value = "";
  state.modalDays = new Set();
  syncDayChips();
  setModalCategory(defaultCat);
  updateRecurrenceFields();
  renderTimeRows([defaultCat === "study" ? "17:00" : "09:00"]);
  document.getElementById("deleteInModalBtn").style.display = "none";
  document.getElementById("reminderModal").style.display = "flex";
}

window.openEditModal = (id) => {
  const r = state.reminders.find((x) => x.id === id);
  if (!r) return;
  state.editingId = id;
  document.getElementById("modalTitle").textContent = t().modalEditTitle(r.title);
  document.getElementById("remId").value = r.id;
  document.getElementById("remTitle").value = r.title;
  document.getElementById("remDosage").value = r.dosage || "";
  document.getElementById("remSubject").value = r.subject || "";
  document.getElementById("remDuration").value = r.durationMinutes || "60";
  document.getElementById("remRecurrence").value = r.recurrence || "daily";
  document.getElementById("remStartDate").value = r.startDate || state.todayDate;
  document.getElementById("remEndDate").value = r.endDate || "";
  document.getElementById("remIntervalDays").value = Math.max(2, Number(r.intervalDays) || 2);
  document.getElementById("remMonthDay").value = Math.min(31, Math.max(1, Number(r.monthDay) || 1));
  document.getElementById("remFollowUp").value = r.followUpMinutes ?? 0;
  document.getElementById("remNotes").value = r.notes || "";
  state.modalDays = new Set(r.daysOfWeek || []);
  syncDayChips();
  setModalCategory(r.category || "other");
  updateRecurrenceFields();
  renderTimeRows(r.times && r.times.length ? r.times : ["09:00"]);
  document.getElementById("deleteInModalBtn").style.display = "inline-flex";
  document.getElementById("reminderModal").style.display = "flex";
};

function syncDayChips() {
  document.querySelectorAll("#remDaysChips .day-chip").forEach((b) => {
    b.classList.toggle("active", state.modalDays.has(Number(b.dataset.day)));
  });
}

/* ---------- Events ---------- */
function bindEvents() {
  document.querySelectorAll(".nav-item").forEach((btn) => btn.addEventListener("click", () => switchView(btn.dataset.view)));

  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebarBackdrop").classList.add("open");
  });
  document.getElementById("sidebarBackdrop").addEventListener("click", () => {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop").classList.remove("open");
  });

  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("vmw_theme", next);
    updateThemeButton(next);
  });

  document.getElementById("langToggleBtn").addEventListener("click", toggleLanguage);
  document.getElementById("langTopBtn").addEventListener("click", toggleLanguage);

  document.getElementById("openNewModalBtn").addEventListener("click", () => openNewModal("medication"));
  document.getElementById("quickAddMedBtn").addEventListener("click", () => openNewModal("medication"));
  document.getElementById("quickAddStudyBtn").addEventListener("click", () => openNewModal("study"));
  document.getElementById("addMedFromViewBtn").addEventListener("click", () => openNewModal("medication"));
  document.getElementById("addStudyFromViewBtn").addEventListener("click", () => openNewModal("study"));
  document.getElementById("addAllFromViewBtn").addEventListener("click", () => openNewModal("other"));
  document.getElementById("bannerGoSettingsBtn").addEventListener("click", () => switchView("settings"));

  document.getElementById("closeModalBtn").addEventListener("click", () => (document.getElementById("reminderModal").style.display = "none"));
  document.getElementById("cancelModalBtn").addEventListener("click", () => (document.getElementById("reminderModal").style.display = "none"));
  document.getElementById("deleteInModalBtn").addEventListener("click", () => state.editingId && deleteReminder(state.editingId));

  document.getElementById("closeDayModalBtn").addEventListener("click", () => {
    state.dayModalDate = null;
    document.getElementById("dayModal").style.display = "none";
  });
  document.getElementById("addOnDayBtn").addEventListener("click", () => {
    const d = state.dayModalDate;
    state.dayModalDate = null;
    document.getElementById("dayModal").style.display = "none";
    openNewModal("other", d);
  });

  document.querySelectorAll("#modalCategoryChips .cat-chip").forEach((b) => b.addEventListener("click", () => setModalCategory(b.dataset.cat)));
  document.getElementById("remRecurrence").addEventListener("change", updateRecurrenceFields);

  document.querySelectorAll("#remDaysChips .day-chip").forEach((b) => {
    b.addEventListener("click", () => {
      const d = Number(b.dataset.day);
      const rec = document.getElementById("remRecurrence").value;
      if (rec === "weekly") state.modalDays = new Set([d]);
      else if (state.modalDays.has(d)) state.modalDays.delete(d);
      else state.modalDays.add(d);
      syncDayChips();
    });
  });

  document.getElementById("addTimeRowBtn").addEventListener("click", () => {
    const times = getCurrentTimeRows();
    times.push("20:00");
    renderTimeRows(times);
  });

  document.getElementById("reminderForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const titleVal = document.getElementById("remTitle").value.trim();
    if (!titleVal) {
      toast(state.lang === "en" ? "Please enter a title" : "من فضلك اكتب العنوان");
      document.getElementById("remTitle").focus();
      return;
    }
    const timesVal = getCurrentTimeRows();
    if (timesVal.length === 0) {
      toast(state.lang === "en" ? "Please add at least one time" : "من فضلك أضف وقتاً واحداً على الأقل");
      return;
    }
    const rec = document.getElementById("remRecurrence").value;
    const payload = {
      title: titleVal,
      category: state.modalCategory,
      dosage: document.getElementById("remDosage").value.trim(),
      subject: document.getElementById("remSubject").value.trim(),
      durationMinutes: document.getElementById("remDuration").value || null,
      recurrence: rec,
      startDate: document.getElementById("remStartDate").value || state.todayDate,
      endDate: document.getElementById("remEndDate").value || null,
      intervalDays: rec === "every_other_day" ? 2 : Math.max(1, Number(document.getElementById("remIntervalDays").value) || 1),
      daysOfWeek: [...state.modalDays],
      monthDay: Number(document.getElementById("remMonthDay").value) || null,
      times: timesVal,
      followUpMinutes: Number(document.getElementById("remFollowUp").value) || 0,
      notes: document.getElementById("remNotes").value.trim(),
    };
    try {
      if (state.editingId) {
        await api(`/api/reminders/${state.editingId}`, { method: "PUT", body: JSON.stringify(payload) });
        toast(t().toastUpdated);
      } else {
        await api("/api/reminders", { method: "POST", body: JSON.stringify(payload) });
        toast(t().toastSaved);
      }
      document.getElementById("reminderModal").style.display = "none";
      await refreshAllViews();
    } catch (err) {
      toast(err.message);
    }
  });

  document.getElementById("calTodayBtn").addEventListener("click", () => {
    state.calCursor = state.todayDate;
    renderCalendar();
  });
  document.getElementById("calPrevBtn").addEventListener("click", () => {
    if (state.calMode === "month") {
      const dt = parseDate(state.calCursor);
      dt.setUTCMonth(dt.getUTCMonth() - 1);
      state.calCursor = fmtDate(dt);
    } else state.calCursor = addDays(state.calCursor, -7);
    renderCalendar();
  });
  document.getElementById("calNextBtn").addEventListener("click", () => {
    if (state.calMode === "month") {
      const dt = parseDate(state.calCursor);
      dt.setUTCMonth(dt.getUTCMonth() + 1);
      state.calCursor = fmtDate(dt);
    } else state.calCursor = addDays(state.calCursor, 7);
    renderCalendar();
  });
  document.querySelectorAll(".seg-btn").forEach((b) => b.addEventListener("click", () => {
    state.calMode = b.dataset.calmode;
    renderCalendar();
  }));

  document.getElementById("allSearchInput").addEventListener("input", renderAllTable);
  document.getElementById("allCategoryFilter").addEventListener("change", renderAllTable);
  document.getElementById("clearSamplesBtn").addEventListener("click", async () => {
    if (!confirm(t().confirmClearSamples)) return;
    await api("/api/reminders/clear-samples", { method: "POST" });
    toast(t().toastSamplesCleared);
    await refreshAllViews();
  });

  document.getElementById("addNoteBtn").addEventListener("click", openNewNoteModal);
  document.getElementById("noteSearchInput").addEventListener("input", renderNotebook);
  document.getElementById("closeNoteModalBtn").addEventListener("click", () => (document.getElementById("noteModal").style.display = "none"));
  document.getElementById("cancelNoteModalBtn").addEventListener("click", () => (document.getElementById("noteModal").style.display = "none"));
  document.getElementById("deleteNoteModalBtn").addEventListener("click", () => state.editingNoteId && deleteNote(state.editingNoteId));
  document.querySelectorAll("#noteColorPicker .color-dot").forEach((b) => {
    b.addEventListener("click", () => setNoteColor(b.dataset.color));
  });
  document.getElementById("noteForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("noteTitle").value.trim();
    const content = document.getElementById("noteContent").value;
    if (!title && !content.trim()) {
      toast(state.lang === "en" ? "Write a title or note content" : "اكتب عنوان أو محتوى للملاحظة");
      return;
    }
    try {
      if (state.editingNoteId) {
        await api(`/api/notes/${encodeURIComponent(state.editingNoteId)}`, {
          method: "PUT",
          body: JSON.stringify({ title, content, color: state.noteColor }),
        });
        toast(t().toastUpdated);
      } else {
        await api("/api/notes", {
          method: "POST",
          body: JSON.stringify({ title, content, color: state.noteColor }),
        });
        toast(state.lang === "en" ? "Note saved 📓" : "تم حفظ الملاحظة 📓");
      }
      document.getElementById("noteModal").style.display = "none";
      await loadAndRenderNotebook();
    } catch (err) {
      toast(err.message);
    }
  });

  document.getElementById("musicRefreshBtn").addEventListener("click", loadAndRenderMusic);
  document.getElementById("musicPlayBtn").addEventListener("click", async () => {
    const query = document.getElementById("musicQueryInput").value.trim();
    if (!query) {
      toast(state.lang === "en" ? "Enter a song name or YouTube URL" : "اكتب اسم أغنية أو رابط يوتيوب");
      return;
    }
    const sel = document.getElementById("musicVoiceSelect").value || "";
    const [guildId, voiceChannelId] = sel.split("|");
    try {
      toast(state.lang === "en" ? "Searching..." : "جاري البحث...");
      const res = await api("/api/music/play", {
        method: "POST",
        body: JSON.stringify({ guildId, voiceChannelId, query }),
      });
      document.getElementById("musicQueryInput").value = "";
      toast(res.action === "queued"
        ? (state.lang === "en" ? `Added to queue (#${res.position})` : `اتضافت للطابور (#${res.position})`)
        : (state.lang === "en" ? `Now playing: ${res.song.title}` : `شغّال دلوقتي: ${res.song.title}`));
      await loadAndRenderMusic();
    } catch (err) {
      toast(err.message);
    }
  });

  document.getElementById("chatStartNewBtn").addEventListener("click", () => {
    const uid = document.getElementById("chatTargetIdInput").value.trim();
    if (!uid) return;
    state.activeDmUserId = uid;
    renderActiveDmThread();
  });
  document.getElementById("chatRefreshBtn").addEventListener("click", () => loadAndRenderChat(true));
  document.getElementById("cancelReplyBtn").addEventListener("click", clearReply);
  document.getElementById("cancelAttachmentBtn").addEventListener("click", clearAttachment);

  document.getElementById("attachFileBtn").addEventListener("click", () => {
    document.getElementById("chatFileInput").click();
  });
  document.getElementById("chatFileInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) setAttachmentFromFile(file);
  });

  // Ctrl+V paste image directly into chat
  document.getElementById("chatComposeInput").addEventListener("paste", (e) => {
    const items = e.clipboardData?.items || [];
    for (const item of items) {
      if (item.type && item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          setAttachmentFromFile(file);
          e.preventDefault();
          break;
        }
      }
    }
  });

  // GIF Picker events
  document.getElementById("toggleGifBtn").addEventListener("click", () => {
    const pop = document.getElementById("gifPickerPopover");
    const open = pop.style.display === "none";
    pop.style.display = open ? "flex" : "none";
    if (open) renderGifPicker(document.getElementById("gifSearchInput").value.trim());
  });
  document.getElementById("closeGifPickerBtn").addEventListener("click", () => {
    document.getElementById("gifPickerPopover").style.display = "none";
  });
  document.querySelectorAll(".gif-tab-btn").forEach((b) => {
    b.addEventListener("click", () => {
      state.gifTab = b.dataset.giftab;
      document.getElementById("gifSearchInput").value = "";
      renderGifPicker("");
    });
  });
  let gifTimer = null;
  document.getElementById("gifSearchInput").addEventListener("input", (e) => {
    clearTimeout(gifTimer);
    const q = e.target.value.trim();
    gifTimer = setTimeout(() => {
      if (q) state.gifTab = "trending";
      renderGifPicker(q);
    }, 350);
  });

  document.querySelectorAll(".chat-mode-btn").forEach((b) => {
    b.addEventListener("click", () => {
      state.chatMode = b.dataset.chatmode;
      clearReply();
      loadAndRenderChat(false);
    });
  });

  document.getElementById("chatComposeForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const isCh = state.chatMode === "channels";
    const targetId = isCh
      ? state.activeChannelId
      : (state.activeDmUserId || document.getElementById("chatTargetIdInput").value || "").trim();
    const content = document.getElementById("chatComposeInput").value.trim();
    if (!targetId || (!content && !state.chatAttachment)) return;
    try {
      const endpoint = isCh ? `/api/channels/${encodeURIComponent(targetId)}/send` : "/api/dms/send";
      const body = isCh
        ? {
            content,
            attachment: state.chatAttachment || null,
            replyToMessageId: state.chatReplyTo?.id || null,
          }
        : {
            userId: targetId,
            content,
            attachment: state.chatAttachment || null,
            replyToMessageId: state.chatReplyTo?.id || null,
            replyToMeta: state.chatReplyTo || null,
          };
      await api(endpoint, { method: "POST", body: JSON.stringify(body) });
      if (!isCh) state.activeDmUserId = targetId;
      document.getElementById("chatComposeInput").value = "";
      clearAttachment();
      clearReply();
      toast(t().chatSent);
      await loadAndRenderChat(false);
    } catch (err) {
      toast(err.message);
    }
  });

  document.getElementById("settingsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const updated = await api("/api/settings", {
        method: "PUT",
        body: JSON.stringify({
          botName: document.getElementById("setBotName").value.trim() || "PulseSchedule",
          ownerNickname: document.getElementById("setOwnerNick").value.trim() || "van",
          timezone: document.getElementById("setTimezone").value,
          tone: document.getElementById("setTone").value,
          defaultDeliveryMode: document.getElementById("setDeliveryMode").value,
          defaultFollowUpMinutes: Number(document.getElementById("setFollowUp").value) || 0,
          targetUserId: document.getElementById("setTargetUserId").value.trim(),
          targetChannelId: document.getElementById("setTargetChannelId").value.trim(),
        }),
      });
      state.settings = updated;
      updateHeaderAndBot();
      toast(t().toastSettings);
    } catch (err) {
      toast(err.message);
    }
  });
}

bootstrap().catch((err) => {
  console.error("Bootstrap error:", err);
  toast("Failed to load data / تعذر تحميل البيانات");
});
