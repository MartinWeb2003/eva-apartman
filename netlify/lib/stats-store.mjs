/**
 * Eva Apartman — storage for the anonymous counts (Netlify Blobs)
 *
 * One tiny entry per event, with everything in its key:
 *   2027-01-31/visit/hr/google/<random>
 * Nothing is ever read and rewritten, so simultaneous visitors can't
 * overwrite each other's counts.
 */
import crypto from 'node:crypto';
import { getStore } from '@netlify/blobs';

export const EVENTS = ['visit', 'dates', 'inquiry', 'whatsapp'];
export const LANGS = ['en', 'hr', 'pl', 'de', 'sl', 'cs'];
export const SOURCES = ['direct', 'google', 'search', 'ai', 'facebook', 'instagram', 'booking', 'airbnb', 'other'];

/* tools/admin-dev.js supplies an in-memory store; production uses Blobs. */
const store = () => globalThis.__evaStatsStore || getStore('stats');

const day = d => d.toISOString().slice(0, 10);

export function isValid(e) {
  return !!e && EVENTS.includes(e.event) && LANGS.includes(e.lang) && SOURCES.includes(e.source);
}

export async function record(e) {
  await store().set(`${day(new Date())}/${e.event}/${e.lang}/${e.source}/${crypto.randomUUID()}`, '1');
}

/** Counts for the last `days` days (today included): [{ event, lang, source, n }]. */
export async function summary(days) {
  const now = new Date();
  const from = new Date(now.getTime() - (days - 1) * 86400000);
  const months = [];
  for (let d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), 1)); d <= now; d.setUTCMonth(d.getUTCMonth() + 1)) {
    months.push(day(d).slice(0, 7));
  }
  const lists = await Promise.all(months.map(prefix => store().list({ prefix })));
  const counts = new Map();
  for (const { key } of lists.flatMap(l => l.blobs)) {
    const [date, event, lang, source] = key.split('/');
    if (date < day(from)) continue;
    const k = `${event}/${lang}/${source}`;
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  return [...counts].map(([k, n]) => {
    const [event, lang, source] = k.split('/');
    return { event, lang, source, n };
  });
}
