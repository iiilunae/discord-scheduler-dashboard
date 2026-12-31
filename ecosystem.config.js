module.exports = {
  apps: [
    {
      name: "discord-scheduler-dashboard",
      script: "src/index.js",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "256M",
      env: {
        NODE_ENV: "production",
        PORT: 3001,
        HOST: "0.0.0.0",
        TIMEZONE: "Africa/Cairo",
      },
    },
  ],
};
