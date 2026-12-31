"use strict";

const {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus,
  VoiceConnectionStatus,
  NoSubscriberBehavior,
  entersState,
  StreamType,
} = require("@discordjs/voice");
const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");
const { Ytdl } = require("@distube/ytdl-core");
const ytSearch = require("yt-search");

// Make sure ffmpeg-static path is available to @discordjs/voice
try {
  const ffmpegPath = require("ffmpeg-static");
  if (ffmpegPath && !process.env.FFMPEG_PATH) {
    process.env.FFMPEG_PATH = ffmpegPath;
  }
} catch (_) {}

const ytdl = new Ytdl();
const COLOR_MASALA = "#9B5555";
const COLOR_STRAWBERRY = "#F0CDD2";

class GuildMusicPlayer {
  constructor(service, guild, voiceChannel, textChannel) {
    this.service = service;
    this.guild = guild;
    this.voiceChannel = voiceChannel;
    this.textChannel = textChannel;
    this.queue = [];
    this.currentSong = null;
    this.isPlaying = false;
    this.isPaused = false;
    this.isLooping = false;
    this.volume = 0.85;
    this.currentResource = null;
    this.idleTimer = null;
    this.connection = null;
    this.player = null;
  }

  async initialize() {
    this.connection = joinVoiceChannel({
      channelId: this.voiceChannel.id,
      guildId: this.guild.id,
      adapterCreator: this.guild.voiceAdapterCreator,
      selfDeaf: true,
      selfMute: false,
    });

    this.player = createAudioPlayer({
      behaviors: {
        noSubscriber: NoSubscriberBehavior.Play,
        maxMissedFrames: Math.round(5000 / 20),
      },
    });

    this.player.on(AudioPlayerStatus.Idle, () => {
      if (this.isLooping && this.currentSong) {
        this.playStream(this.currentSong);
      } else {
        this.currentSong = null;
        this.isPlaying = false;
        this.isPaused = false;
        this.playNext();
      }
    });

    this.player.on("error", (err) => {
      console.error(`[MUSIC] Audio error in ${this.guild.name}:`, err.message);
      this.service.emitError(err.message);
      this.currentSong = null;
      this.isPlaying = false;
      this.isPaused = false;
      this.playNext();
    });

    this.connection.on(VoiceConnectionStatus.Disconnected, async () => {
      try {
        await Promise.race([
          entersState(this.connection, VoiceConnectionStatus.Signalling, 5000),
          entersState(this.connection, VoiceConnectionStatus.Connecting, 5000),
        ]);
      } catch (_) {
        this.destroy();
      }
    });

    this.connection.subscribe(this.player);
    await entersState(this.connection, VoiceConnectionStatus.Ready, 20000);
    this.service.emitUpdate();
    return true;
  }

  async playStream(song) {
    try {
      const isDirectAudio = /\.(mp3|wav|ogg|m4a|flac|aac)(\?.*)?$/i.test(song.url);
      let resource;
      if (isDirectAudio) {
        resource = createAudioResource(song.url, {
          inputType: StreamType.Arbitrary,
          inlineVolume: true,
        });
      } else {
        const stream = ytdl.download(song.url, {
          filter: { hasAudio: true, hasVideo: false },
          highWaterMark: 1 << 25,
          dlChunkSize: 0,
        });
        stream.on("error", (err) => {
          console.error("[MUSIC-STREAM]", err.message);
          this.service.emitError(err.message);
        });
        resource = createAudioResource(stream, {
          inputType: StreamType.Arbitrary,
          inlineVolume: true,
        });
      }
      if (resource.volume) resource.volume.setVolume(this.volume);
      this.currentResource = resource;
      this.player.play(resource);
      this.currentSong = song;
      this.isPlaying = true;
      this.isPaused = false;
      this.service.emitUpdate();
    } catch (err) {
      console.error("[MUSIC] Stream error:", err.message);
      this.service.emitError(err.message);
      this.currentSong = null;
      this.isPlaying = false;
      this.playNext();
    }
  }

  async playNext() {
    if (this.queue.length === 0) {
      this.isPlaying = false;
      this.isPaused = false;
      this.currentSong = null;
      this.service.emitUpdate();
      if (this.idleTimer) clearTimeout(this.idleTimer);
      this.idleTimer = setTimeout(() => {
        if (!this.isPlaying && this.queue.length === 0) this.destroy();
      }, 180000);
      return;
    }
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    const next = this.queue.shift();
    await this.playStream(next);
    if (this.textChannel) {
      this.textChannel.send(this.buildNowPlayingPayload()).catch(() => {});
    }
  }

  enqueue(song) {
    this.queue.push(song);
    this.service.emitUpdate();
    return this.queue.length;
  }

  togglePause() {
    if (!this.currentSong) return false;
    if (this.isPaused) {
      this.player.unpause();
      this.isPaused = false;
      this.isPlaying = true;
    } else {
      this.player.pause();
      this.isPaused = true;
      this.isPlaying = false;
    }
    this.service.emitUpdate();
    return this.isPaused;
  }

  skip() {
    if (!this.currentSong) return null;
    const skipped = this.currentSong;
    this.isLooping = false;
    this.player.stop();
    this.service.emitUpdate();
    return skipped;
  }

  toggleLoop() {
    this.isLooping = !this.isLooping;
    this.service.emitUpdate();
    return this.isLooping;
  }

  setVolume(volPercent) {
    const clamped = Math.min(150, Math.max(0, Number(volPercent) || 0));
    this.volume = clamped / 100;
    if (this.currentResource?.volume) {
      this.currentResource.volume.setVolume(this.volume);
    }
    this.service.emitUpdate();
    return clamped;
  }

  removeFromQueue(index) {
    if (index < 0 || index >= this.queue.length) return null;
    const [removed] = this.queue.splice(index, 1);
    this.service.emitUpdate();
    return removed;
  }

  destroy() {
    if (this.idleTimer) clearTimeout(this.idleTimer);
    try { this.player?.stop(true); } catch (_) {}
    try { this.connection?.destroy(); } catch (_) {}
    this.service.players.delete(this.guild.id);
    this.service.emitUpdate();
  }

  toState() {
    return {
      guildId: this.guild.id,
      guildName: this.guild.name,
      voiceChannelId: this.voiceChannel?.id || null,
      voiceChannelName: this.voiceChannel?.name || "",
      currentSong: this.currentSong,
      isPlaying: this.isPlaying,
      isPaused: this.isPaused,
      isLooping: this.isLooping,
      volume: Math.round(this.volume * 100),
      queue: this.queue,
    };
  }

  buildNowPlayingPayload() {
    const s = this.currentSong;
    const embed = new EmbedBuilder()
      .setColor(COLOR_MASALA)
      .setTitle(s ? "🎵 شغّال دلوقتي" : "🎶 قائمة الموسيقى")
      .setDescription(
        s
          ? `[**${s.title}**](${s.url})\n⏱️ \`${s.duration}\` • 📻 <#${this.voiceChannel.id}> • 🔊 \`${Math.round(this.volume * 100)}%\`\n🔁 التكرار: ${this.isLooping ? "`مفعّل`" : "`معطّل`"} • ${this.isPaused ? "`متوقف مؤقتاً ⏸️`" : "`يعمل ▶️`"}`
          : "لا يوجد مقطع قيد التشغيل حالياً."
      )
      .setThumbnail(s?.thumbnail || null)
      .setFooter({ text: "PulseSchedule • Music" });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("music_pp")
        .setLabel(this.isPaused ? "تشغيل" : "إيقاف مؤقت")
        .setEmoji(this.isPaused ? "▶️" : "⏸️")
        .setStyle(this.isPaused ? ButtonStyle.Success : ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("music_skip")
        .setLabel("التالي")
        .setEmoji("⏭️")
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId("music_loop")
        .setLabel("تكرار")
        .setEmoji("🔁")
        .setStyle(this.isLooping ? ButtonStyle.Success : ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("music_stop")
        .setLabel("إيقاف")
        .setEmoji("⏹️")
        .setStyle(ButtonStyle.Danger)
    );
    return { embeds: [embed], components: [row] };
  }
}

class MusicService {
  constructor() {
    this.players = new Map();
    this.listeners = new Set();
  }

  onUpdate(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emitUpdate() {
    const snap = this.getSnapshot();
    for (const fn of this.listeners) {
      try { fn(snap); } catch (_) {}
    }
  }

  emitError(message) {
    const snap = this.getSnapshot();
    snap.error = message;
    for (const fn of this.listeners) {
      try { fn(snap); } catch (_) {}
    }
  }

  getPlayer(guildId) {
    return this.players.get(guildId) || null;
  }

  async getOrCreatePlayer(guild, voiceChannel, textChannel = null) {
    let player = this.players.get(guild.id);
    if (!player) {
      player = new GuildMusicPlayer(this, guild, voiceChannel, textChannel);
      await player.initialize();
      this.players.set(guild.id, player);
    } else if (voiceChannel && player.voiceChannel?.id !== voiceChannel.id) {
      player.voiceChannel = voiceChannel;
    }
    if (textChannel) player.textChannel = textChannel;
    return player;
  }

  extractYoutubeId(input) {
    const s = String(input || "").trim();
    const patterns = [
      /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/i,
      /(?:[?&]v=)([a-zA-Z0-9_-]{11})/i,
      /(?:youtube\.com\/(?:embed|shorts|live|v)\/)([a-zA-Z0-9_-]{11})/i,
    ];
    for (const re of patterns) {
      const m = s.match(re);
      if (m && m[1]) return m[1];
    }
    return null;
  }

  async searchSong(query) {
    const clean = String(query || "").trim();
    if (!clean) return null;

    // 0. Direct audio URL (.mp3, .wav, .ogg, .m4a, .flac)
    if (/^https?:\/\/.+\.(mp3|wav|ogg|m4a|flac|aac)(\?.*)?$/i.test(clean)) {
      const name = decodeURIComponent(clean.split("/").pop().split("?")[0] || "Audio Stream");
      return {
        title: name,
        url: clean,
        duration: "Audio",
        thumbnail: null,
        author: "Direct Audio",
      };
    }

    const videoId = this.extractYoutubeId(clean);
    const canonicalUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : clean;

    // 1. If it's a YouTube URL, resolve by exact videoId (handles youtu.be & ?si= cleanly)
    if (videoId) {
      // 1a. yt-search by videoId (fast & reliable)
      try {
        const v = await ytSearch({ videoId });
        if (v && v.title) {
          return {
            title: v.title,
            url: v.url || canonicalUrl,
            duration: v.timestamp || `${Math.floor((v.seconds || 0) / 60)}:${String((v.seconds || 0) % 60).padStart(2, "0")}`,
            thumbnail: v.thumbnail || v.image || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
            author: v.author?.name || "YouTube",
          };
        }
      } catch (err) {
        console.warn("[MUSIC] ytSearch(videoId) warning:", err.message);
      }

      // 1b. ytdl.getInfo fallback
      try {
        const info = await ytdl.getInfo(canonicalUrl);
        const d = info.videoDetails;
        const sec = parseInt(d.lengthSeconds || "0", 10);
        return {
          title: d.title,
          url: canonicalUrl,
          duration: `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`,
          thumbnail: d.thumbnails?.[d.thumbnails.length - 1]?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          author: d.author?.name || "YouTube",
        };
      } catch (err) {
        console.warn("[MUSIC] ytdl.getInfo warning:", err.message);
      }

      // 1c. Public YouTube oEmbed fallback (always returns title/author/thumb)
      try {
        const r = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(canonicalUrl)}&format=json`);
        if (r.ok) {
          const data = await r.json();
          return {
            title: data.title || "YouTube Video",
            url: canonicalUrl,
            duration: "Live / YT",
            thumbnail: data.thumbnail_url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
            author: data.author_name || "YouTube",
          };
        }
      } catch (err) {
        console.warn("[MUSIC] oEmbed warning:", err.message);
      }
    }

    // 2. Keyword search fallback
    try {
      const res = await ytSearch(videoId || clean);
      const v = res?.videos?.[0];
      if (v) {
        return {
          title: v.title,
          url: v.url,
          duration: v.timestamp || `${Math.floor((v.seconds || 0) / 60)}:${String((v.seconds || 0) % 60).padStart(2, "0")}`,
          thumbnail: v.thumbnail || v.image || null,
          author: v.author?.name || "YouTube",
        };
      }
    } catch (err) {
      console.error("[MUSIC] Search error:", err.message);
    }
    return null;
  }

  getSnapshot() {
    return {
      players: [...this.players.values()].map((p) => p.toState()),
    };
  }
}

const musicService = new MusicService();
module.exports = { musicService, COLOR_STRAWBERRY, COLOR_MASALA };
