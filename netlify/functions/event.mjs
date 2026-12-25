/**
 * Eva Apartman — records one anonymous event (Netlify Function)
 * ---------------------------------------------------------------------------
 *   POST /api/event  { event, lang, source }  →  204
 *
 * Sent by js/track.js. Only the fixed words listed in netlify/lib/stats-store.mjs
 * are accepted, so nothing personal can be stored even by mistake.
 */
import { isValid, record } from '../lib/stats-store.mjs';

export const config = {
  path: '/api/event',
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};

const BOTS = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit/i;
const reply = status => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

export default async function handler(req) {
  if (req.method !== 'POST') return reply(405);
  // Browsers always send Origin on a POST; other sites and scripts are turned away.
  if (req.headers.get('origin') !== new URL(req.url).origin) return reply(403);
  if (BOTS.test(req.headers.get('user-agent') || '')) return reply(204);
  try {
    const text = await req.text();
    let body = null;
    try { body = text.length <= 300 ? JSON.parse(text) : null; } catch { /* invalid */ }
    if (!isValid(body)) return reply(400);
    await record(body);
    return reply(204);
  } catch (err) {
    console.error(err);
    return reply(500);
  }
}
