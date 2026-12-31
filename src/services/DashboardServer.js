"use strict";

const http = require("http");
const path = require("path");
const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");
const { AttachmentBuilder } = require("discord.js");
const { storeService, CATEGORY_META } = require("./StoreService");
const schedulerService = require("./SchedulerService");
const { musicService } = require("./MusicService");
const { getNowParts } = require("../utils/recurrence");

const SESSION_COOKIE = "vmw_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const DEFAULT_ADMIN_ID = "691356951656923207";

class DashboardServer {
  constructor() {
    this.client = null;
    this.io = null;
    this.server = null;
    this.sessionSecret =
      process.env.DASHBOARD_SESSION_SECRET ||
      crypto
        .createHash("sha256")
        .update(process.env.BOT_TOKEN || "vmw-session-fallback-secret")
        .digest("hex");
  }

  getAdminUserIds() {
    const ids = new Set();
    const rawAdmins = (process.env.ADMIN_USER_IDS || DEFAULT_ADMIN_ID).split(/[,\s]+/);
    for (const id of rawAdmins) {
      if (id.trim()) ids.add(id.trim());
    }
    return ids;
  }

  getAllowedUserIds() {
    const ids = this.getAdminUserIds();
    const targetEnv = (process.env.DEFAULT_TARGET_USER_ID || "").trim();
    if (targetEnv) ids.add(targetEnv);
    const targetStored = (storeService.getSettings().targetUserId || "").trim();
    if (targetStored) ids.add(targetStored);
    return ids;
  }

  parseCookies(cookieHeader) {
    const out = {};
    if (!cookieHeader) return out;
    for (const part of cookieHeader.split(";")) {
      const idx = part.indexOf("=");
      if (idx === -1) continue;
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      out[k] = v;
    }
    return out;
  }

  signSession(payload) {
    const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
    const sig = crypto.createHmac("sha256", this.sessionSecret).update(data).digest("base64url");
    return `${data}.${sig}`;
  }

  verifySession(token) {
    if (!token || !token.includes(".")) return null;
    const [data, sig] = token.split(".");
    const expected = crypto.createHmac("sha256", this.sessionSecret).update(data).digest("base64url");
    if (sig.length !== expected.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    try {
      const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
      if (!parsed || !parsed.id || Date.now() > parsed.exp) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  getOAuthConfig(req) {
    const clientId = (process.env.DISCORD_CLIENT_ID || this.client?.user?.id || "").trim() || null;
    const clientSecret = (process.env.DISCORD_CLIENT_SECRET || "").trim() || null;
    const proto = req?.headers?.["x-forwarded-proto"] || req?.protocol || "http";
    const host = req?.get ? req.get("host") : `localhost:${process.env.PORT || "3001"}`;
    const redirectUri = (process.env.DISCORD_REDIRECT_URI || "").trim() || `${proto}://${host}/auth/callback`;
    return {
      clientId,
      clientSecret,
      redirectUri,
      configured: Boolean(clientId && clientSecret),
    };
  }

  isOAuthEnforced() {
    const clientId = (process.env.DISCORD_CLIENT_ID || this.client?.user?.id || "").trim();
    const clientSecret = (process.env.DISCORD_CLIENT_SECRET || "").trim();
    return Boolean(clientId && clientSecret);
  }

  getAuthenticatedSession(cookieHeader) {
    const cookies = this.parseCookies(cookieHeader);
    const session = this.verifySession(cookies[SESSION_COOKIE]);
    if (!session) return null;
    const allowed = this.getAllowedUserIds();
    if (!allowed.has(session.id)) return null;
    return session;
  }

  start(client = null) {
    this.client = client;
    const app = express();
    this.server = http.createServer(app);
    this.io = new Server(this.server, { cors: { origin: "*" } });

    this.io.use((socket, next) => {
      if (!this.isOAuthEnforced()) return next();
      const session = this.getAuthenticatedSession(socket.handshake.headers?.cookie);
      if (!session) return next(new Error("UNAUTHORIZED"));
      socket.user = session;
      next();
    });

    app.use(cors());
    app.use(express.json({ limit: "15mb" }));
    app.use(express.static(path.join(__dirname, "../../public")));

    this.registerAuthRoutes(app);
    this.registerRoutes(app);

    storeService.onChange((event, payload) => {
      if (this.io) {
        this.io.emit("sync", {
          event,
          payload,
          stats: storeService.getTodayStats(),
        });
      }
    });

    musicService.onUpdate((music) => {
      if (this.io) {
        this.io.emit("sync", {
          event: "music_updated",
          music,
        });
      }
    });

    this.io.on("connection", (socket) => {
      socket.emit("init", {
        bot: this.getBotStatus(),
        stats: storeService.getTodayStats(),
      });
    });

    const port = parseInt(process.env.PORT || "3001", 10);
    const host = process.env.HOST || "0.0.0.0";
    this.server.listen(port, host, () => {
      console.log(`[DASHBOARD] PulseSchedule dashboard running on http://localhost:${port}`);
    });
  }

  getUserPresence(userId) {
    if (!this.client || !this.client.isReady() || !userId) {
      return { status: "offline", activity: null };
    }
    for (const guild of this.client.guilds.cache.values()) {
      const member = guild.members.cache.get(userId);
      if (member && member.presence) {
        const status = member.presence.status || "offline"; // online | idle | dnd | offline
        let activity = null;
        const acts = member.presence.activities || [];
        const custom = acts.find((a) => a.type === 4); // Custom Status
        const other = acts.find((a) => a.type !== 4);
        if (custom && custom.state) {
          activity = custom.state;
        } else if (other && other.name) {
          activity = other.name;
        }
        return { status, activity };
      }
    }
    return { status: "offline", activity: null };
  }

  getBotStatus() {
    const ready = Boolean(this.client && this.client.isReady());
    return {
      online: ready,
      mode: ready ? "connected" : "standalone",
      username: ready ? this.client.user.username : storeService.getSettings().botName,
      tag: ready ? this.client.user.tag : "Standalone Preview",
      avatar: ready ? this.client.user.displayAvatarURL({ dynamic: true }) : null,
      guildCount: ready ? this.client.guilds.cache.size : 0,
      ping: ready ? Math.round(this.client.ws.ping) : null,
    };
  }

  registerAuthRoutes(app) {
    app.get("/auth/me", (req, res) => {
      const oauth = this.getOAuthConfig(req);
      const session = this.getAuthenticatedSession(req.headers.cookie);
      const role = session
        ? this.getAdminUserIds().has(session.id)
          ? "admin"
          : "user"
        : oauth.configured
          ? null
          : "preview";
      res.json({
        authenticated: Boolean(session),
        oauthConfigured: oauth.configured,
        authRequired: oauth.configured,
        role,
        redirectUri: oauth.redirectUri,
        adminIds: [...this.getAdminUserIds()],
        user: session
          ? { id: session.id, username: session.username, tag: session.tag, avatar: session.avatar }
          : null,
      });
    });

    app.get("/auth/login", (req, res) => {
      const oauth = this.getOAuthConfig(req);
      if (!oauth.configured) {
        return res.status(503).send(
          `<html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تفعيل تسجيل الدخول</title></head>
          <body style="font-family:Cairo,sans-serif;background:#FFF9FA;color:#4A2626;padding:40px;text-align:center;">
            <div style="max-width:480px;margin:auto;background:#F6DFE3;border:1px solid #DFB3BA;border-radius:18px;padding:28px;">
              <h2 style="margin-top:0;">⚙️ تسجيل الدخول غير مفعّل بعد</h2>
              <p>أضف <code>DISCORD_CLIENT_ID</code> و <code>DISCORD_CLIENT_SECRET</code> في ملف <code>.env</code> على السيرفر، وأضف الرابط ده في Discord Developer Portal → OAuth2 → Redirects:</p>
              <p><code style="background:#FFF9FA;padding:6px 10px;border-radius:8px;display:inline-block;direction:ltr;">${oauth.redirectUri}</code></p>
              <a href="/" style="display:inline-block;margin-top:12px;background:#9B5555;color:#FFF4F6;padding:10px 20px;border-radius:10px;text-decoration:none;font-weight:700;">العودة للداشبورد</a>
            </div>
          </body></html>`
        );
      }

      const params = new URLSearchParams({
        client_id: oauth.clientId,
        redirect_uri: oauth.redirectUri,
        response_type: "code",
        scope: "identify",
      });
      res.redirect(`https://discord.com/oauth2/authorize?${params.toString()}`);
    });

    app.get("/auth/callback", async (req, res) => {
      try {
        const code = req.query.code;
        if (!code) return res.redirect("/");

        const oauth = this.getOAuthConfig(req);
        if (!oauth.configured) return res.redirect("/");

        const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: oauth.clientId,
            client_secret: oauth.clientSecret,
            grant_type: "authorization_code",
            code,
            redirect_uri: oauth.redirectUri,
          }),
        });

        const tokenData = await tokenRes.json();
        if (!tokenData.access_token) {
          return res.status(401).send("فشل التحقق من حساب ديسكورد. <a href='/'>حاول مرة أخرى</a>");
        }

        const userRes = await fetch("https://discord.com/api/users/@me", {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });
        const user = await userRes.json();
        if (!user || !user.id) {
          return res.status(401).send("تعذر جلب بيانات المستخدم.");
        }

        const allowed = this.getAllowedUserIds();
        if (!allowed.has(user.id)) {
          return res.status(403).send(
            `<html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>غير مصرح</title></head>
            <body style="font-family:Cairo,sans-serif;background:#FFF9FA;color:#4A2626;padding:40px;text-align:center;">
              <div style="max-width:440px;margin:auto;background:#F6DFE3;border:1px solid #DFB3BA;border-radius:18px;padding:28px;">
                <h2 style="margin-top:0;">🔒 غير مصرح لك بالدخول</h2>
                <p>الداشبورد خاصة ومقصورة على الأدمن والمستخدم المصرح له فقط.</p>
                <a href="/auth/logout" style="display:inline-block;margin-top:12px;background:#9B5555;color:#FFF4F6;padding:10px 20px;border-radius:10px;text-decoration:none;font-weight:700;">تسجيل الخروج</a>
              </div>
            </body></html>`
          );
        }

        const avatarUrl = user.avatar
          ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`
          : "https://cdn.discordapp.com/embed/avatars/0.png";

        const signed = this.signSession({
          id: user.id,
          username: user.global_name || user.username,
          tag: user.username,
          avatar: avatarUrl,
          exp: Date.now() + SESSION_TTL_MS,
        });

        res.setHeader(
          "Set-Cookie",
          `${SESSION_COOKIE}=${encodeURIComponent(signed)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
        );
        res.redirect("/");
      } catch (err) {
        console.error("[DASHBOARD-AUTH]", err);
        res.status(500).send("حدث خطأ أثناء تسجيل الدخول.");
      }
    });

    app.get("/auth/logout", (req, res) => {
      res.setHeader("Set-Cookie", `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
      res.redirect("/");
    });
  }

  registerRoutes(app) {
    const requireAuth = (req, res, next) => {
      if (!this.isOAuthEnforced()) return next();
      const session = this.getAuthenticatedSession(req.headers.cookie);
      if (!session) {
        return res.status(401).json({ error: "يرجى تسجيل الدخول بحساب ديسكورد المصرح له أولاً" });
      }
      req.authUser = session;
      next();
    };

    const requireAdmin = (req, res, next) => {
      if (!this.isOAuthEnforced()) return next();
      const session = this.getAuthenticatedSession(req.headers.cookie);
      if (!session) {
        return res.status(401).json({ error: "يرجى تسجيل الدخول أولاً" });
      }
      if (!this.getAdminUserIds().has(session.id)) {
        return res.status(403).json({ error: "هذا القسم مخصص للأدمن فقط" });
      }
      req.authUser = session;
      next();
    };

    // Server Text Channels (Admin Chat)
    app.get("/api/channels", requireAdmin, async (req, res) => {
      if (!this.client || !this.client.isReady()) return res.json([]);
      const list = [];
      for (const guild of this.client.guilds.cache.values()) {
        await guild.channels.fetch().catch(() => {});
        const textChs = guild.channels.cache
          .filter((ch) => ch.isTextBased() && !ch.isVoiceBased() && !ch.isThread())
          .sort((a, b) => (a.rawPosition ?? 0) - (b.rawPosition ?? 0));
        for (const ch of textChs.values()) {
          list.push({
            id: ch.id,
            name: ch.name,
            guildId: guild.id,
            guildName: guild.name,
            parentName: ch.parent?.name || null,
          });
        }
      }
      res.json(list);
    });

    app.get("/api/channels/:channelId/messages", requireAdmin, async (req, res) => {
      try {
        if (!this.client || !this.client.isReady()) {
          return res.status(503).json({ error: "البوت غير متصل بديسكورد" });
        }
        const ch = await this.client.channels.fetch(req.params.channelId).catch(() => null);
        if (!ch || !ch.isTextBased()) return res.status(404).json({ error: "القناة غير موجودة" });

        const fetched = await ch.messages.fetch({ limit: 40 });
        const byId = new Map(fetched.map((m) => [m.id, m]));
        const messages = [...fetched.values()].reverse().map((m) => {
          const attachments = m.attachments?.size
            ? [...m.attachments.values()].map((a) => ({
                url: a.url,
                name: a.name || "file",
                contentType: a.contentType || "",
              }))
            : [];
          const e = m.embeds?.[0];
          const embed = e
            ? {
                title: e.title || "",
                description: e.description || "",
                color: e.color ? `#${e.color.toString(16).padStart(6, "0")}` : null,
                fields: (e.fields || []).map((f) => ({ name: f.name, value: f.value })),
              }
            : null;
          const reactions = m.reactions?.cache?.size
            ? [...m.reactions.cache.values()].map((r) => ({ emoji: r.emoji.name || "👍", count: r.count || 1 }))
            : [];
          let replyTo = null;
          if (m.reference?.messageId && byId.has(m.reference.messageId)) {
            const ref = byId.get(m.reference.messageId);
            replyTo = {
              id: ref.id,
              author: ref.member?.displayName || ref.author?.username || "User",
              content: (ref.content || "[مرفق]").slice(0, 80),
            };
          }
          return {
            discordMessageId: m.id,
            channelId: ch.id,
            author: m.member?.displayName || m.author?.globalName || m.author?.username || "User",
            avatar: m.author?.displayAvatarURL({ dynamic: true }) || null,
            direction: m.author?.id === this.client.user.id ? "out" : "in",
            content: m.content || "",
            attachments,
            embed,
            reactions,
            replyTo,
            timestamp: m.createdTimestamp || Date.now(),
            editedAt: m.editedTimestamp || null,
            deleted: false,
          };
        });
        res.json(messages);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.post("/api/channels/:channelId/send", requireAdmin, async (req, res) => {
      try {
        if (!this.client || !this.client.isReady()) {
          return res.status(503).json({ error: "البوت غير متصل بديسكورد" });
        }
        const ch = await this.client.channels.fetch(req.params.channelId).catch(() => null);
        if (!ch || !ch.isTextBased()) return res.status(404).json({ error: "القناة غير موجودة" });

        const content = String(req.body?.content || "").trim();
        const replyToMessageId = req.body?.replyToMessageId || null;
        const attRaw = req.body?.attachment || null;
        let file = null;
        if (attRaw && attRaw.dataBase64) {
          const base64 = attRaw.dataBase64.includes(",") ? attRaw.dataBase64.split(",")[1] : attRaw.dataBase64;
          file = new AttachmentBuilder(Buffer.from(base64, "base64"), { name: attRaw.name || "image.png" });
        }
        if (!content && !file) {
          return res.status(400).json({ error: "اكتب رسالة أو أرفق صورة" });
        }

        const payload = {};
        if (content) payload.content = content;
        if (file) payload.files = [file];
        if (replyToMessageId) payload.reply = { messageReference: replyToMessageId, failIfNotExists: false };

        const sent = await ch.send(payload);
        res.json({ success: true, id: sent.id });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    // DM Conversations (Admin Chat) with live Discord presence
    app.get("/api/dms", requireAdmin, (req, res) => {
      const convos = storeService.getDms().map((c) => ({
        ...c,
        presence: this.getUserPresence(c.userId),
      }));
      res.json(convos);
    });

    app.post("/api/dms/send", requireAdmin, async (req, res) => {
      try {
        const userId = String(req.body?.userId || "").trim();
        const content = String(req.body?.content || "").trim();
        const replyToMessageId = req.body?.replyToMessageId || null;
        const replyToMeta = req.body?.replyToMeta || null;
        const attRaw = req.body?.attachment || null;

        let file = null;
        if (attRaw && attRaw.dataBase64) {
          const base64 = attRaw.dataBase64.includes(",")
            ? attRaw.dataBase64.split(",")[1]
            : attRaw.dataBase64;
          file = new AttachmentBuilder(Buffer.from(base64, "base64"), {
            name: attRaw.name || "image.png",
          });
        }

        if (!userId || (!content && !file)) {
          return res.status(400).json({ error: "اكتب رسالة أو أرفق صورة" });
        }
        if (!this.client || !this.client.isReady()) {
          return res.status(503).json({ error: "البوت غير متصل بديسكورد حالياً (أضف BOT_TOKEN في .env)" });
        }
        const user = await this.client.users.fetch(userId).catch(() => null);
        if (!user) {
          return res.status(404).json({ error: "تعذر العثور على المستخدم" });
        }

        const payload = {};
        if (content) payload.content = content;
        if (file) payload.files = [file];
        if (replyToMessageId) {
          payload.reply = { messageReference: replyToMessageId, failIfNotExists: false };
        }

        const sent = await user.send(payload);
        const sentAttachments = sent.attachments?.size
          ? [...sent.attachments.values()].map((a) => ({
              url: a.url,
              name: a.name || "file",
              contentType: a.contentType || "",
            }))
          : [];

        const msg = storeService.pushDmMessage({
          userId: user.id,
          username: user.globalName || user.username,
          tag: user.tag || user.username,
          avatar: user.displayAvatarURL({ dynamic: true }),
          discordMessageId: sent.id,
          content,
          direction: "out",
          kind: "text",
          attachments: sentAttachments,
          replyTo: replyToMessageId
            ? {
                id: replyToMessageId,
                author: replyToMeta?.author || "رسالة",
                content: String(replyToMeta?.content || "").slice(0, 80),
              }
            : null,
          timestamp: sent.createdTimestamp || Date.now(),
        });
        res.json({ success: true, message: msg });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    // GIF Search & Trending endpoint (Tenor public web + curated fallback)
    app.get("/api/gifs", requireAdmin, async (req, res) => {
      const q = String(req.query.q || "").trim();
      const isTrending = req.query.trending === "1" || !q;
      const fallback = [
        { url: "https://media.tenor.com/7zK_7-g5R4EAAAAC/thumbs-up-ok.gif", preview: "https://media.tenor.com/7zK_7-g5R4EAAAAM/thumbs-up-ok.gif", title: "Thumbs Up" },
        { url: "https://media.tenor.com/2roX3uxz_68AAAAC/cat-cat-meme.gif", preview: "https://media.tenor.com/2roX3uxz_68AAAAM/cat-cat-meme.gif", title: "Cat" },
        { url: "https://media.tenor.com/x8v1oNUOmg4AAAAC/rickroll-roll.gif", preview: "https://media.tenor.com/x8v1oNUOmg4AAAAM/rickroll-roll.gif", title: "Dance" },
      ];
      try {
        const slug = encodeURIComponent(q.toLowerCase().replace(/\s+/g, "-"));
        const targetUrl = isTrending ? "https://tenor.com/" : `https://tenor.com/search/${slug}-gifs`;
        const r = await fetch(targetUrl, {
          headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
        });
        const html = await r.text();
        const matches = [...new Set(html.match(/https:\/\/media\.tenor\.com\/[A-Za-z0-9_-]+AAAAM\/[A-Za-z0-9_.-]+\.gif/g) || [])];
        if (matches.length > 0) {
          return res.json(
            matches.slice(0, 24).map((previewUrl) => ({
              url: previewUrl.replace("AAAAM/", "AAAAC/"),
              preview: previewUrl,
              title: q || "Trending GIF",
            }))
          );
        }
      } catch (_) {}
      res.json(fallback);
    });

    // Pull latest DM history (messages, embeds, attachments, reactions) directly from Discord
    app.post("/api/dms/:userId/sync", requireAdmin, async (req, res) => {
      try {
        const userId = String(req.params.userId || "").trim();
        if (!this.client || !this.client.isReady()) {
          return res.status(503).json({ error: "البوت غير متصل بديسكورد حالياً" });
        }
        const user = await this.client.users.fetch(userId).catch(() => null);
        if (!user) return res.status(404).json({ error: "تعذر العثور على المستخدم" });
        const dm = await user.createDM().catch(() => null);
        if (!dm) return res.status(400).json({ error: "تعذر فتح قناة الخاص" });

        const fetched = await dm.messages.fetch({ limit: 30 }).catch(() => null);
        if (!fetched) return res.json({ success: true, count: 0 });

        let count = 0;
        for (const m of [...fetched.values()].reverse()) {
          const attachments = m.attachments?.size
            ? [...m.attachments.values()].map((a) => ({
                url: a.url,
                name: a.name || "file",
                contentType: a.contentType || "",
              }))
            : [];
          const e = m.embeds?.[0];
          const embed = e
            ? {
                title: e.title || "",
                description: e.description || "",
                color: e.color ? `#${e.color.toString(16).padStart(6, "0")}` : null,
                fields: (e.fields || []).map((f) => ({ name: f.name, value: f.value })),
              }
            : null;
          const reactions = m.reactions?.cache?.size
            ? [...m.reactions.cache.values()].map((r) => ({
                emoji: r.emoji.name || "👍",
                count: r.count || 1,
              }))
            : [];
          const isOut = m.author?.id === this.client.user.id;
          storeService.pushDmMessage({
            userId: user.id,
            username: user.globalName || user.username,
            tag: user.tag || user.username,
            avatar: user.displayAvatarURL({ dynamic: true }),
            discordMessageId: m.id,
            content: m.content || "",
            direction: isOut ? "out" : "in",
            kind: embed ? "reminder" : "text",
            embed,
            attachments,
            reactions,
            timestamp: m.createdTimestamp || Date.now(),
          });
          count++;
        }
        res.json({ success: true, count, dms: storeService.getDms() });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.get("/api/bootstrap", requireAuth, (req, res) => {
      const settings = storeService.getSettings();
      const now = getNowParts(settings.timezone);
      res.json({
        bot: this.getBotStatus(),
        settings,
        categories: CATEGORY_META,
        now,
        stats: storeService.getTodayStats(),
        reminders: storeService.getReminders(),
      });
    });

    app.get("/api/status", requireAuth, (req, res) => {
      res.json({
        bot: this.getBotStatus(),
        stats: storeService.getTodayStats(),
      });
    });

    app.get("/api/discord/channels", requireAuth, async (req, res) => {
      if (!this.client || !this.client.isReady()) {
        return res.json({ connected: false, channels: [] });
      }
      const channels = [];
      for (const guild of this.client.guilds.cache.values()) {
        for (const ch of guild.channels.cache.values()) {
          if (ch.isTextBased() && !ch.isThread()) {
            channels.push({ id: ch.id, name: ch.name, guildName: guild.name });
          }
        }
      }
      res.json({ connected: true, channels });
    });

    app.get("/api/reminders", requireAuth, (req, res) => {
      res.json(storeService.getReminders());
    });

    app.post("/api/reminders", requireAuth, (req, res) => {
      try {
        const body = req.body || {};
        if (!body.title || !String(body.title).trim()) {
          return res.status(400).json({ error: "العنوان مطلوب" });
        }
        const created = storeService.createReminder(body);
        res.status(201).json(created);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.put("/api/reminders/:id", requireAuth, (req, res) => {
      try {
        const updated = storeService.updateReminder(req.params.id, req.body || {});
        if (!updated) return res.status(404).json({ error: "التذكير غير موجود" });
        res.json(updated);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.delete("/api/reminders/:id", requireAuth, (req, res) => {
      const ok = storeService.deleteReminder(req.params.id);
      if (!ok) return res.status(404).json({ error: "التذكير غير موجود" });
      res.json({ success: true });
    });

    app.post("/api/reminders/clear-samples", requireAuth, (req, res) => {
      const remaining = storeService.clearSampleData();
      res.json({ success: true, reminders: remaining });
    });

    app.get("/api/calendar", requireAuth, (req, res) => {
      const settings = storeService.getSettings();
      const now = getNowParts(settings.timezone);
      const start = req.query.start || now.dateStr;
      const end = req.query.end || start;
      const occurrences = storeService.getCalendarOccurrences(start, end);
      res.json({ start, end, occurrences });
    });

    app.post("/api/occurrences/status", requireAuth, (req, res) => {
      const { occKey, status, note } = req.body || {};
      if (!occKey || !["done", "skipped", "pending"].includes(status)) {
        return res.status(400).json({ error: "بيانات غير صالحة" });
      }
      const result = storeService.setOccurrenceStatus(occKey, status, {
        by: req.authUser?.username || "dashboard",
        note,
      });
      res.json({
        success: true,
        completion: result,
        stats: storeService.getTodayStats(),
      });
    });

    app.post("/api/reminders/:id/test-notify", requireAuth, async (req, res) => {
      const r = storeService.getReminderById(req.params.id);
      if (!r) return res.status(404).json({ error: "التذكير غير موجود" });
      if (!this.client || !this.client.isReady()) {
        return res.status(503).json({ error: "البوت غير متصل بديسكورد حالياً (أضف BOT_TOKEN في .env)" });
      }
      const settings = storeService.getSettings();
      const now = getNowParts(settings.timezone);
      const occKey = `${r.id}__${now.dateStr}__${now.timeStr}`;
      const ok = await schedulerService.sendReminderNotification(r, occKey, now.dateStr, now.timeStr, "main");
      if (!ok) {
        return res.status(400).json({ error: "تعذر الإرسال — تأكد من Target User ID أو Channel ID في الإعدادات" });
      }
      res.json({ success: true });
    });

    /* ---------- Notebook API ---------- */
    app.get("/api/notes", requireAuth, (req, res) => {
      res.json(storeService.getNotes());
    });

    app.post("/api/notes", requireAuth, (req, res) => {
      const { title, content, color, pinned } = req.body || {};
      if (!String(title || "").trim() && !String(content || "").trim()) {
        return res.status(400).json({ error: "اكتب عنوان أو محتوى للملاحظة" });
      }
      res.status(201).json(storeService.createNote({ title, content, color, pinned }));
    });

    app.put("/api/notes/:id", requireAuth, (req, res) => {
      const updated = storeService.updateNote(req.params.id, req.body || {});
      if (!updated) return res.status(404).json({ error: "الملاحظة غير موجودة" });
      res.json(updated);
    });

    app.delete("/api/notes/:id", requireAuth, (req, res) => {
      const ok = storeService.deleteNote(req.params.id);
      if (!ok) return res.status(404).json({ error: "الملاحظة غير موجودة" });
      res.json({ success: true });
    });

    /* ---------- Music Bot API ---------- */
    app.get("/api/music/state", requireAuth, (req, res) => {
      const voiceChannels = [];
      if (this.client && this.client.isReady()) {
        for (const guild of this.client.guilds.cache.values()) {
          for (const ch of guild.channels.cache.values()) {
            if (ch.isVoiceBased()) {
              voiceChannels.push({
                guildId: guild.id,
                guildName: guild.name,
                id: ch.id,
                name: ch.name,
                memberCount: ch.members?.size || 0,
              });
            }
          }
        }
      }
      res.json({
        connected: Boolean(this.client && this.client.isReady()),
        voiceChannels,
        ...musicService.getSnapshot(),
      });
    });

    app.post("/api/music/play", requireAuth, async (req, res) => {
      try {
        if (!this.client || !this.client.isReady()) {
          return res.status(503).json({ error: "البوت غير متصل بديسكورد حالياً" });
        }
        const { guildId, voiceChannelId, query } = req.body || {};
        if (!query || !String(query).trim()) {
          return res.status(400).json({ error: "اكتب اسم الأغنية أو رابط يوتيوب" });
        }
        const guild =
          (guildId && this.client.guilds.cache.get(guildId)) ||
          this.client.guilds.cache.first();
        if (!guild) return res.status(404).json({ error: "البوت مش موجود في أي سيرفر" });

        const vc =
          (voiceChannelId && guild.channels.cache.get(voiceChannelId)) ||
          guild.channels.cache.find((c) => c.isVoiceBased());
        if (!vc || !vc.isVoiceBased()) {
          return res.status(400).json({ error: "اختر روم صوتي صحيح" });
        }

        const song = await musicService.searchSong(query);
        if (!song) return res.status(404).json({ error: "ملقتش الأغنية دي على يوتيوب" });
        song.requester = {
          id: req.authUser?.id || "dashboard",
          username: req.authUser?.username || "Dashboard",
        };

        const player = await musicService.getOrCreatePlayer(guild, vc, null);
        if (!player.currentSong && !player.isPlaying && !player.isPaused) {
          await player.playStream(song);
          return res.json({ success: true, action: "playing", song, ...musicService.getSnapshot() });
        } else {
          const position = player.enqueue(song);
          return res.json({ success: true, action: "queued", position, song, ...musicService.getSnapshot() });
        }
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });

    app.post("/api/music/control", requireAuth, (req, res) => {
      const { guildId, action, value } = req.body || {};
      const player =
        (guildId && musicService.getPlayer(guildId)) ||
        musicService.players.values().next().value;
      if (!player) return res.status(404).json({ error: "مفيش أغنية شغالة حالياً" });

      if (action === "toggle_pause") player.togglePause();
      else if (action === "skip") player.skip();
      else if (action === "loop") player.toggleLoop();
      else if (action === "volume") player.setVolume(value);
      else if (action === "remove") player.removeFromQueue(Number(value));
      else if (action === "stop") player.destroy();
      else return res.status(400).json({ error: "إجراء غير معروف" });

      res.json({ success: true, ...musicService.getSnapshot() });
    });

    app.get("/api/settings", requireAuth, (req, res) => {
      res.json(storeService.getSettings());
    });

    app.put("/api/settings", requireAdmin, (req, res) => {
      const allowed = [
        "botName",
        "ownerNickname",
        "timezone",
        "defaultDeliveryMode",
        "targetUserId",
        "targetChannelId",
        "tone",
        "defaultFollowUpMinutes",
      ];
      const patch = {};
      for (const key of allowed) {
        if (req.body && req.body[key] !== undefined) patch[key] = req.body[key];
      }
      const updated = storeService.updateSettings(patch);
      res.json(updated);
    });

    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "../../public/index.html"));
    });
  }
}

const dashboardServer = new DashboardServer();
module.exports = dashboardServer;
