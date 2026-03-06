# MorningNews Bot

Telegram bot that delivers a curated five-article morning brief (computer science advances + world politics) every day at 07:00 Asia/Singapore.

> **Note:** per Rayen's instructions, this project was scaffolded and pushed by an OpenClaw clawbot.

## Features
- Fetches recent stories via NewsAPI with opinionated topic filters
- Formats a concise morning digest and sends it via Telegram
- Uses `node-cron` with timezone support to schedule daily delivery
- Supports manual trigger via `RUN_ON_STARTUP=true`

## Getting Started
```bash
npm install
cp .env.example .env   # fill in TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, NEWS_API_KEY
node src/newsletterBot.js
```
Keep the process running (tmux, PM2, systemd, Docker, etc.) so the cron job fires daily.

## Environment Variables
| Variable | Description |
| --- | --- |
| `TELEGRAM_BOT_TOKEN` | Bot token from @BotFather |
| `TELEGRAM_CHAT_ID` | Chat/group ID that should receive the brief |
| `NEWS_API_KEY` | NewsAPI key for fetching latest articles |
| `NEWS_LANGUAGE` | Optional ISO language code (default: `en`) |
| `RUN_ON_STARTUP` | Set to `true` to fire immediately on launch |

---
Made with ☕️ + 🤖.
