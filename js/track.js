/**
 * Eva Apartman — anonymous visit counts
 *
 * Counts four things, shown under "Statistika" in /admin:
 *   visit      the site was opened
 *   dates      a check-in and check-out were picked
 *   inquiry    the enquiry form was sent
 *   whatsapp   a WhatsApp link was clicked
 *
 * Each is sent at most once per browser tab, with the page language and the
 * kind of site the visitor came from. No cookies, no visitor ID, no dates,
 * names or contact details. sessionStorage remembers only what this tab has
 * already sent, and the browser clears it when the tab closes.
 */
(function () {
  'use strict';

  function off() {
    if (navigator.webdriver || navigator.globalPrivacyControl) return true;
    // Set by /admin after signing in, so the hosts don't count themselves.
    try { return localStorage.getItem('eva-no-track') === '1'; } catch (e) { return false; }
  }

  function classify() {
    var utm = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase();
    var host = '';
    try { if (document.referrer) host = new URL(document.referrer).hostname.toLowerCase(); } catch (e) { /* ignore */ }
    if (host === location.hostname) host = '';
    var s = utm || host;
    if (!s) return 'direct';
    if (/google/.test(s)) return 'google';
    if (/facebook|^fb|messenger/.test(s)) return 'facebook';
    if (/instagram|^ig$/.test(s)) return 'instagram';
    if (/booking\.|^booking$/.test(s)) return 'booking';
    if (/airbnb/.test(s)) return 'airbnb';
    if (/bing|duckduckgo|yahoo|seznam|ecosia|yandex/.test(s)) return 'search';
    if (/chatgpt|openai|perplexity|claude|copilot/.test(s)) return 'ai';
    return 'other';
  }

  var KEY = 'eva-track';
  var state = { sent: {} };
  try { state = JSON.parse(sessionStorage.getItem(KEY)) || state; } catch (e) { /* private mode */ }
  if (!state.source) state.source = classify();

  function track(event) {
    if (off() || state.sent[event]) return;
    state.sent[event] = 1;
    try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
    var body = JSON.stringify({ event: event, lang: document.documentElement.lang, source: state.source });
    try {
      if (!navigator.sendBeacon || !navigator.sendBeacon('/api/event', body)) {
        fetch('/api/event', { method: 'POST', body: body, keepalive: true }).catch(function () {});
      }
    } catch (e) { /* counting must never break the page */ }
  }

  document.addEventListener('eva:dates', function (e) { if (e.detail.start && e.detail.end) track('dates'); });
  document.addEventListener('eva:inquiry', function () { track('inquiry'); });
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a[href*="wa.me/"]')) track('whatsapp');
  }, true);

  track('visit');
})();
