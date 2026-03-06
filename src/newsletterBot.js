import axios from 'axios';
import cron from 'node-cron';
import TelegramBot from 'node-telegram-bot-api';
import { DateTime } from 'luxon';
import dotenv from 'dotenv';

dotenv.config();

const {
  TELEGRAM_BOT_TOKEN,
  TELEGRAM_CHAT_ID,
  NEWS_API_KEY,
  NEWS_LANGUAGE = 'en',
} = process.env;

if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID || !NEWS_API_KEY) {
  throw new Error('Missing env vars. Ensure TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, and NEWS_API_KEY are set.');
}

const bot = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: false });

const TOPIC_QUERY = '"computer science" OR "artificial intelligence" OR "machine learning" OR "geopolitics" OR "world politics"';

async function fetchArticles(limit = 5) {
  const params = {
    q: TOPIC_QUERY,
    language: NEWS_LANGUAGE,
    sortBy: 'publishedAt',
    pageSize: 20,
  };

  const response = await axios.get('https://newsapi.org/v2/everything', {
    params,
    headers: {
      Authorization: NEWS_API_KEY,
    },
  });

  const articles = (response.data?.articles || [])
    .filter((article) => article.title && article.url)
    .slice(0, limit);

  return articles;
}

function formatNewsletter(articles) {
  if (!articles.length) {
    return 'No relevant articles were found today. Check back tomorrow!';
  }

  const headerTime = DateTime.now().setZone('Asia/Singapore').toFormat('cccc, d LLL yyyy');
  const lines = [
    `\u2600\ufe0f Morning Brief — ${headerTime}`,
    '',
  ];

  articles.forEach((article, index) => {
    const published = article.publishedAt
      ? DateTime.fromISO(article.publishedAt).setZone('Asia/Singapore').toFormat('HH:mm')
      : '—';

    lines.push(
      `${index + 1}. ${article.title} (${published})\n${article.source?.name || 'Source'}\n${article.url}`,
    );
    lines.push('');
  });

  lines.push('Have a good one. 942');
  return lines.join('\n');
}

async function sendNewsletter() {
  try {
    const articles = await fetchArticles();
    const message = formatNewsletter(articles);
    await bot.sendMessage(TELEGRAM_CHAT_ID, message, { disable_web_page_preview: false });
    console.log('Newsletter sent at', new Date().toISOString());
  } catch (error) {
    console.error('Failed to send newsletter:', error.response?.data || error.message);
  }
}

function startScheduler() {
  cron.schedule(
    '0 7 * * *',
    sendNewsletter,
    {
      timezone: 'Asia/Singapore',
      scheduled: true,
    },
  );

  console.log('Scheduler initialized: daily 07:00 Asia/Singapore');
}

if (process.env.RUN_ON_STARTUP === 'true') {
  sendNewsletter();
}

startScheduler();
