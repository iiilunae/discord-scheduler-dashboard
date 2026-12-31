"use strict";

const { SlashCommandBuilder, InteractionContextType, ApplicationIntegrationType } = require("discord.js");

const commandDefinitions = [
  new SlashCommandBuilder()
    .setName("remind")
    .setDescription("إدارة التذكيرات والأدوية")
    .addSubcommand((sub) =>
      sub
        .setName("add")
        .setDescription("إضافة تذكير جديد (دواء، عادة، موعد، أو أي حاجة)")
        .addStringOption((opt) =>
          opt.setName("title").setDescription("اسم التذكير أو الدواء").setRequired(true)
        )
        .addStringOption((opt) =>
          opt
            .setName("category")
            .setDescription("التصنيف")
            .setRequired(true)
            .addChoices(
              { name: "💊 دواء", value: "medication" },
              { name: "📚 مذاكرة", value: "study" },
              { name: "✨ عادة يومية", value: "habit" },
              { name: "📅 موعد", value: "appointment" },
              { name: "📌 تذكير عام", value: "other" }
            )
        )
        .addStringOption((opt) =>
          opt
            .setName("time")
            .setDescription("الوقت بصيغة HH:MM (مثال: 09:00 أو 09:00,21:00 لأكثر من مرة)")
            .setRequired(true)
        )
        .addStringOption((opt) =>
          opt
            .setName("recurrence")
            .setDescription("التكرار")
            .setRequired(true)
            .addChoices(
              { name: "يومياً", value: "daily" },
              { name: "يوم ويوم", value: "every_other_day" },
              { name: "كل X يوم", value: "every_n_days" },
              { name: "مرة في الأسبوع", value: "weekly" },
              { name: "أيام محددة", value: "specific_days" },
              { name: "شهرياً", value: "monthly" },
              { name: "مرة واحدة", value: "once" }
            )
        )
        .addIntegerOption((opt) =>
          opt.setName("interval_days").setDescription("لو اخترت (كل X يوم): اكتب عدد الأيام").setMinValue(2).setMaxValue(90)
        )
        .addStringOption((opt) =>
          opt
            .setName("days")
            .setDescription("أرقام الأيام مفصولة بفاصلة: 0=أحد,1=إثنين,2=ثلاثاء,3=أربعاء,4=خميس,5=جمعة,6=سبت")
        )
        .addStringOption((opt) =>
          opt.setName("date").setDescription("تاريخ البداية YYYY-MM-DD (اختياري)")
        )
        .addStringOption((opt) =>
          opt.setName("dosage").setDescription("الجرعة (للأدوية، مثال: حبة بعد الأكل)")
        )
        .addStringOption((opt) =>
          opt.setName("notes").setDescription("ملاحظات إضافية")
        )
        .addStringOption((opt) =>
          opt
            .setName("delivery")
            .setDescription("مكان إرسال التذكير")
            .addChoices(
              { name: "الإعداد الافتراضي", value: "default" },
              { name: "الخاص (DM)", value: "dm" },
              { name: "القناة الحالية", value: "channel" }
            )
        )
        .addIntegerOption((opt) =>
          opt.setName("followup").setDescription("تذكير متابعة بعد كام دقيقة لو متعملش؟ (0 لإيقاف)").setMinValue(0).setMaxValue(120)
        )
    )
    .addSubcommand((sub) =>
      sub.setName("list").setDescription("عرض كل التذكيرات النشطة")
    )
    .addSubcommand((sub) =>
      sub
        .setName("delete")
        .setDescription("حذف تذكير")
        .addStringOption((opt) =>
          opt.setName("id").setDescription("الـ ID الخاص بالتذكير (من /remind list)").setRequired(true)
        )
    ),

  new SlashCommandBuilder()
    .setName("study")
    .setDescription("إدارة جدول المذاكرة")
    .addSubcommand((sub) =>
      sub
        .setName("add")
        .setDescription("إضافة حصة مذاكرة لجدولك")
        .addStringOption((opt) =>
          opt.setName("subject").setDescription("المادة (مثال: رياضيات)").setRequired(true)
        )
        .addStringOption((opt) =>
          opt.setName("title").setDescription("عنوان الجلسة (مثال: حل شيت 3)").setRequired(true)
        )
        .addStringOption((opt) =>
          opt.setName("time").setDescription("الوقت بصيغة HH:MM (مثال: 17:00)").setRequired(true)
        )
        .addIntegerOption((opt) =>
          opt.setName("duration").setDescription("المدة بالدقائق (مثال: 60)").setRequired(true).setMinValue(10).setMaxValue(480)
        )
        .addStringOption((opt) =>
          opt
            .setName("days")
            .setDescription("الأيام (0=أحد..6=سبت، مثال: 0,2,4) أو اتركه فارغ لليوم فقط")
        )
        .addStringOption((opt) =>
          opt.setName("notes").setDescription("تفاصيل أو أهداف المذاكرة")
        )
    ),

  new SlashCommandBuilder()
    .setName("schedule")
    .setDescription("عرض جدول اليوم أو الأسبوع")
    .addSubcommand((sub) => sub.setName("today").setDescription("عرض جدول وتذكيرات اليوم"))
    .addSubcommand((sub) => sub.setName("week").setDescription("ملخص جدول الـ 7 أيام القادمة")),

  new SlashCommandBuilder()
    .setName("note")
    .setDescription("النوت بوك وملاحظاتك المرتبطة بالداشبورد")
    .addSubcommand((sub) =>
      sub
        .setName("add")
        .setDescription("إضافة ملاحظة جديدة في النوت بوك")
        .addStringOption((opt) => opt.setName("title").setDescription("عنوان الملاحظة").setRequired(true))
        .addStringOption((opt) => opt.setName("content").setDescription("محتوى الملاحظة").setRequired(true))
        .addStringOption((opt) =>
          opt
            .setName("color")
            .setDescription("لون الكارت")
            .addChoices(
              { name: "🍓 Strawberry", value: "strawberry" },
              { name: "🤎 Cream", value: "cream" },
              { name: "💜 Lavender", value: "lavender" },
              { name: "🌿 Sage", value: "sage" },
              { name: "🧈 Butter", value: "butter" }
            )
        )
    )
    .addSubcommand((sub) => sub.setName("list").setDescription("عرض كل الملاحظات"))
    .addSubcommand((sub) =>
      sub
        .setName("delete")
        .setDescription("حذف ملاحظة")
        .addStringOption((opt) => opt.setName("id").setDescription("ID الملاحظة").setRequired(true))
    ),

  new SlashCommandBuilder()
    .setName("music")
    .setDescription("تشغيل الموسيقى في الروم الصوتي")
    .addSubcommand((sub) =>
      sub
        .setName("play")
        .setDescription("تشغيل أغنية أو رابط يوتيوب")
        .addStringOption((opt) => opt.setName("query").setDescription("اسم الأغنية أو رابط يوتيوب").setRequired(true))
    )
    .addSubcommand((sub) => sub.setName("pause").setDescription("إيقاف مؤقت / استئناف"))
    .addSubcommand((sub) => sub.setName("skip").setDescription("تخطي الأغنية الحالية"))
    .addSubcommand((sub) => sub.setName("loop").setDescription("تفعيل / إيقاف التكرار"))
    .addSubcommand((sub) => sub.setName("queue").setDescription("عرض قائمة الانتظار"))
    .addSubcommand((sub) =>
      sub
        .setName("volume")
        .setDescription("تعديل مستوى الصوت (0 - 150)")
        .addIntegerOption((opt) => opt.setName("level").setDescription("مستوى الصوت").setRequired(true).setMinValue(0).setMaxValue(150))
    )
    .addSubcommand((sub) => sub.setName("stop").setDescription("إيقاف الموسيقى ومغادرة الروم")),

  new SlashCommandBuilder()
    .setName("dashboard")
    .setDescription("عرض رابط الداشبورد وملخص سريع لليوم"),
];

module.exports = commandDefinitions.map((c) => {
  c.setIntegrationTypes([
    ApplicationIntegrationType.GuildInstall,
    ApplicationIntegrationType.UserInstall,
  ]);
  c.setContexts([
    InteractionContextType.Guild,
    InteractionContextType.BotDM,
    InteractionContextType.PrivateChannel,
  ]);
  return c.toJSON();
});
