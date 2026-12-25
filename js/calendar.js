/**
 * Eva Apartman - Calendar Component
 *
 * Renders a colour-coded calendar inside #calendar-container.
 * Allows selecting a check-in / check-out date range.
 * Depends on: availability.js
 *
 * Split-colour dates:
 *   checkout  → left red / right green  — selectable as check-in (range start)
 *   checkin   → left green / right red  — selectable as check-out (range end)
 *   transition → fully red (back-to-back bookings) — not selectable
 *
 * Public API (attached to window.Calendar):
 *   Calendar.init()           – render the calendar for the current month
 *   Calendar.getStartDate()   – returns Date | null
 *   Calendar.getEndDate()     – returns Date | null
 *   Calendar.reset()          – clear selection
 *   Calendar.describeStay()   – chosen dates and nights as text
 *   Calendar.estimate()       – estimated total as text
 * Fires 'eva:dates' on document whenever the selection changes.
 */

const Calendar = (() => {

  // ── Locale helpers (uses Intl so names update with language) ───
  const LANG_LOCALE = { en: 'en-GB', hr: 'hr-HR', pl: 'pl-PL', de: 'de-DE', sl: 'sl-SI', cs: 'cs-CZ' };

  // The built pages carry their language on <html lang> (/hr/ → hr), which is
  // what the visitor is reading. The stored preference is only a fallback.
  function pageLang() {
    const l = document.documentElement.lang;
    if (LANG_LOCALE[l]) return l;
    try { return localStorage.getItem('eva-lang') || 'en'; } catch (e) { return 'en'; }
  }

  function getLocale() {
    return LANG_LOCALE[pageLang()] || 'en-GB';
  }

  /** €75 / 75 € etc., following the page's language. */
  function money(n) {
    const cents = n % 1 !== 0;
    return new Intl.NumberFormat(getLocale(), {
      style: 'currency', currency: 'EUR',
      minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0
    }).format(n);
  }

  /** Message from js/translations.js in the page language, English fallback. */
  function tr(key, fallback, vars) {
    const dict = (window.EVA_T && (window.EVA_T[pageLang()] || window.EVA_T.en)) || {};
    let msg = dict[key] || fallback;
    Object.keys(vars || {}).forEach(k => { msg = msg.replace('{' + k + '}', vars[k]); });
    return msg;
  }

  function getMonthName(year, month) {
    return new Intl.DateTimeFormat(getLocale(), { month: 'long' })
      .format(new Date(year, month, 1));
  }

  function getWeekdays() {
    // Jan 5 2026 is a Monday — use it as anchor to generate Mon–Sun
    const anchor = new Date(2026, 0, 5);
    const fmt = new Intl.DateTimeFormat(getLocale(), { weekday: 'short' });
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(anchor);
      d.setDate(anchor.getDate() + i);
      return fmt.format(d);
    });
  }

  let currentYear  = new Date().getFullYear();
  let currentMonth = new Date().getMonth();

  let selectedStart = null;
  let selectedEnd   = null;
  let hoverDate     = null;

  // ── DOM references ──────────────────────────────────────────────
  let container, daysGrid, monthYearLabel, errorBox,
      startDisplay, endDisplay;

  function init() {
    container       = document.getElementById('calendar-container');
    errorBox        = document.getElementById('calendar-error');
    startDisplay    = document.getElementById('sel-start-date');
    endDisplay      = document.getElementById('sel-end-date');

    if (!container) return;

    container.innerHTML = buildShell();

    daysGrid       = container.querySelector('.calendar-days');
    monthYearLabel = container.querySelector('.cal-month-year');

    container.querySelector('.cal-prev').addEventListener('click', prevMonth);
    container.querySelector('.cal-next').addEventListener('click', nextMonth);

    if (!selectFromUrl()) openOnFirstFreeMonth();
    renderDays();
  }

  /** Dates picked on the homepage arrive as contact.html?in=…&out=…. */
  function selectFromUrl() {
    const q = new URLSearchParams(window.location.search);
    const iso = /^\d{4}-\d{2}-\d{2}$/;
    if (!iso.test(q.get('in')) || !iso.test(q.get('out'))) return false;
    const start = Availability.parseDate(q.get('in'));
    const end   = Availability.parseDate(q.get('out'));
    if (!Availability.isRangeValid(start, end) || nightsBetween(start, end) < Availability.MIN_NIGHTS) return false;
    selectedStart = start;
    selectedEnd   = end;
    currentYear   = start.getFullYear();
    currentMonth  = start.getMonth();
    updateDisplay();
    return true;
  }

  function nightsBetween(start, end) {
    return Math.round((end - start) / 86400000);
  }

  /** Off season, this month is all grey: open on the first one with a free day. */
  function openOnFirstFreeMonth() {
    const today = new Date();
    for (let i = 0; i < 550; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      if (Availability.isStartable(Availability.getStatus(d))) {
        currentYear  = d.getFullYear();
        currentMonth = d.getMonth();
        return;
      }
    }
  }

  // ── HTML shell (header + weekday row) ──────────────────────────
  function buildShell() {
    const wdCells = getWeekdays().map(d => `<span>${d}</span>`).join('');
    return `
      <div class="calendar-header">
        <button type="button" class="cal-nav-btn cal-prev" aria-label="Previous month">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <span class="cal-month-year"></span>
        <button type="button" class="cal-nav-btn cal-next" aria-label="Next month">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </div>
      <div class="calendar-weekdays">${wdCells}</div>
      <div class="calendar-days"></div>
    `;
  }

  // ── Render days grid ────────────────────────────────────────────
  function renderDays() {
    // Capitalise first letter since some locales return all-lowercase
    const monthName = getMonthName(currentYear, currentMonth);
    monthYearLabel.textContent = `${monthName.charAt(0).toUpperCase()}${monthName.slice(1)} ${currentYear}`;
    daysGrid.innerHTML = '';

    const firstDow = new Date(currentYear, currentMonth, 1).getDay();
    const offset   = (firstDow + 6) % 7; // Monday = 0

    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    for (let i = 0; i < offset; i++) {
      daysGrid.insertAdjacentHTML('beforeend', '<div class="cal-day empty"></div>');
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date   = new Date(currentYear, currentMonth, d);
      const status = Availability.getStatus(date);
      const cell   = document.createElement('div');

      cell.className = `cal-day ${status}`;
      // The night of this date is free on 'available' and 'checkout' days,
      // so that's where the nightly price set in /admin is shown.
      const price = (status === 'available' || status === 'checkout') ? Availability.getPrice(date) : null;
      if (price !== null) {
        cell.innerHTML = `<span class="cal-day-num">${d}</span><span class="cal-day-price">${money(price)}</span>`;
        cell.setAttribute('aria-label', `${formatDisplay(date)}, ${money(price)}`);
      } else {
        cell.textContent = d;
      }
      cell.dataset.date = formatDate(date);
      cell.dataset.status = status;

      applyRangeClasses(cell, date, status);

      // Clickable: available, checkout (can be range start), checkin (can be range end)
      if (status === 'available' || status === 'checkout' || status === 'checkin') {
        cell.addEventListener('click',      () => handleClick(date, status));
        cell.addEventListener('mouseenter', () => handleHover(date, status));
        cell.addEventListener('mouseleave', () => handleHoverLeave(date));
      }

      daysGrid.appendChild(cell);
    }
  }

  // ── Range CSS classes ───────────────────────────────────────────
  function applyRangeClasses(cell, date, status) {
    if (status !== 'available' && status !== 'checkout' && status !== 'checkin') return;

    const d = toDay(date);

    const start = selectedStart ? toDay(selectedStart) : null;
    const end   = selectedEnd   ? toDay(selectedEnd)   : null;
    const hover = hoverDate     ? toDay(hoverDate)      : null;

    let effectiveEnd = end;
    if (start && !end && hover && hover > start) {
      effectiveEnd = hover;
    }

    const isStart = start && d.getTime() === start.getTime();
    const isEnd   = effectiveEnd && d.getTime() === effectiveEnd.getTime();
    const inRange = start && effectiveEnd && d > start && d < effectiveEnd;

    if (isStart) cell.classList.add('selected-start');
    if (isEnd)   cell.classList.add('selected-end');
    if (inRange) cell.classList.add('in-range');
  }

  // ── Click handler ───────────────────────────────────────────────
  function handleClick(date, status) {
    clearError();

    const clickedTs = date.getTime();
    const startTs   = selectedStart ? selectedStart.getTime() : null;

    // Case 1: no start yet, or both already selected → begin new selection
    // checkout dates can be a start; checkin dates cannot start a range
    if (!selectedStart || selectedEnd) {
      if (!Availability.isStartable(status)) {
        showError(tr('cal.err.start', 'This is a check-in day for another guest, so it can only be your check-out. Please pick a green or half-red date to start.'));
        return;
      }
      selectedStart = new Date(date);
      selectedEnd   = null;
      updateDisplay();
      renderDays();
      return;
    }

    // Case 2: start set, no end — clicked same day or earlier → restart
    if (clickedTs <= startTs) {
      if (!Availability.isStartable(status)) {
        showError(tr('cal.err.start', 'This is a check-in day for another guest, so it can only be your check-out. Please pick a green or half-red date to start.'));
        return;
      }
      selectedStart = new Date(date);
      selectedEnd   = null;
      updateDisplay();
      renderDays();
      return;
    }

    // Case 3: start set, clicked a later date → try to set end
    // End must be 'available' or 'checkin'
    if (!Availability.isEndable(status)) {
      showError(tr('cal.err.end', 'This is a check-out day for another guest, so it can only be your check-in. Please pick a green or half-green date as your check-out.'));
      return;
    }

    const invalid = Availability.firstInvalidInRange(selectedStart, date);
    if (invalid) {
      showError(tr('cal.err.gap',
        'Your selection includes a day that is not available ({date}). Please choose dates within one continuous free period.',
        { date: formatDisplay(invalid) }));
      selectedEnd = null;
      updateDisplay();
      renderDays();
      return;
    }

    if (nightsBetween(selectedStart, date) < Availability.MIN_NIGHTS) {
      showError(tr('cal.err.min', 'The minimum stay is {n} nights. Please pick a later check-out date.', { n: Availability.MIN_NIGHTS }));
      return;
    }

    selectedEnd = new Date(date);
    updateDisplay();
    renderDays();
  }

  // ── Hover handler ───────────────────────────────────────────────
  function handleHover(date, status) {
    if (!selectedStart || selectedEnd) return;
    if (date.getTime() <= selectedStart.getTime()) return;
    hoverDate = date;
    updateRangeClasses();
  }

  function handleHoverLeave(date) {
    if (!selectedStart || selectedEnd) return;
    if (hoverDate && hoverDate.getTime() === date.getTime()) {
      hoverDate = null;
      updateRangeClasses();
    }
  }

  // Patch range CSS classes on existing cells without rebuilding DOM.
  function updateRangeClasses() {
    daysGrid.querySelectorAll('.cal-day').forEach(cell => {
      const ds = cell.dataset.date;
      const st = cell.dataset.status;
      if (!ds || !st) return;
      if (st !== 'available' && st !== 'checkout' && st !== 'checkin') return;
      const [y, m, d] = ds.split('-').map(Number);
      cell.classList.remove('selected-start', 'selected-end', 'in-range');
      applyRangeClasses(cell, new Date(y, m - 1, d), st);
    });
  }

  // ── Navigation ──────────────────────────────────────────────────
  function prevMonth() {
    currentMonth--;
    if (currentMonth < 0) { currentMonth = 11; currentYear--; }
    renderDays();
  }

  function nextMonth() {
    currentMonth++;
    if (currentMonth > 11) { currentMonth = 0; currentYear++; }
    renderDays();
  }

  // ── Display updates ─────────────────────────────────────────────
  function updateDisplay() {
    if (!startDisplay || !endDisplay) return;

    if (selectedStart) {
      startDisplay.textContent = formatDisplay(selectedStart);
      startDisplay.classList.remove('empty');
    } else {
      startDisplay.textContent = tr(startDisplay.dataset.i18n || 'contact.cal.nosel', 'Not selected');
      startDisplay.classList.add('empty');
    }

    if (selectedEnd) {
      endDisplay.textContent = formatDisplay(selectedEnd);
      endDisplay.classList.remove('empty');
    } else {
      endDisplay.textContent = tr(endDisplay.dataset.i18n || 'contact.cal.nosel', 'Not selected');
      endDisplay.classList.add('empty');
    }

    updateTotal();

    // js/main.js, js/contact.js and js/track.js listen for this.
    document.dispatchEvent(new CustomEvent('eva:dates', { detail: {
      start: selectedStart ? formatDate(selectedStart) : null,
      end:   selectedEnd   ? formatDate(selectedEnd)   : null
    } }));
  }

  /** "15 June 2027 – 22 June 2027, 7 nights", or '' until both dates are picked. */
  function describeStay() {
    if (!selectedStart || !selectedEnd) return '';
    const n = nightsBetween(selectedStart, selectedEnd);
    return `${formatDisplay(selectedStart)} – ${formatDisplay(selectedEnd)}, ${n} ${nightsWord(n)}`;
  }

  /** Formatted estimated total, or '' when a night has no price. */
  function estimate() {
    if (!selectedStart || !selectedEnd) return '';
    const q = Availability.quote(selectedStart, selectedEnd);
    return q.complete ? money(q.total) : '';
  }

  // ── Estimated total (prices set in /admin) ──────────────────────
  function nightsWord(n) {
    const form = new Intl.PluralRules(getLocale()).select(n);
    return tr('contact.cal.night.' + form, tr('contact.cal.night.other', n === 1 ? 'night' : 'nights'));
  }

  function updateTotal() {
    const box = document.getElementById('sel-total');
    if (!box) return;
    if (!selectedStart || !selectedEnd) { box.hidden = true; return; }
    const q = Availability.quote(selectedStart, selectedEnd);
    // No prices set for any of these nights: say nothing rather than "on request".
    if (!q.priced) { box.hidden = true; return; }
    const nights = `${q.nights} ${nightsWord(q.nights)}`;
    document.getElementById('sel-total-value').textContent = q.complete
      ? `${nights} · ${money(q.total)}`
      : `${nights} · ${tr('contact.cal.onrequest', 'price on request')}`;
    document.getElementById('sel-total-note').textContent = q.complete
      ? tr('contact.cal.totalnote', 'The host confirms the final price with your booking.')
      : '';
    box.hidden = false;
  }

  // ── Error box ───────────────────────────────────────────────────
  function showError(msg) {
    if (!errorBox) return;
    errorBox.textContent = msg;
    errorBox.classList.add('show');
  }

  function clearError() {
    if (!errorBox) return;
    errorBox.textContent = '';
    errorBox.classList.remove('show');
  }

  // ── Helpers ─────────────────────────────────────────────────────
  function toDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDisplay(date) {
    return date.toLocaleDateString(getLocale(), {
      day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  function reset() {
    selectedStart = null;
    selectedEnd   = null;
    hoverDate     = null;
    clearError();
    updateDisplay();
    renderDays();
  }

  function getStartDate() { return selectedStart; }
  function getEndDate()   { return selectedEnd;   }

  function _getWeekdayCells() {
    return getWeekdays().map(d => `<span>${d}</span>`).join('');
  }

  // ── Public API ──────────────────────────────────────────────────
  return { init, reset, getStartDate, getEndDate, describeStay, estimate, _getWeekdayCells, _renderDays: renderDays, _updateDisplay: updateDisplay };
})();

// On the homepage this file is loaded later, when the date picker first opens.
{
  const start = async () => {
    if (!document.getElementById('calendar-container')) return;
    await Availability.ready;
    Calendar.init();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
}

// Re-render when the language changes so month/weekday names update
document.addEventListener('eva:langchange', () => {
  if (document.getElementById('calendar-container')) {
    // i18n.js fires this on page load too, often before Calendar.init() has
    // built the shell (it waits for the availability fetch). Nothing to
    // re-render yet in that case — init() renders in the right language.
    const wd = document.querySelector('.calendar-weekdays');
    if (!wd) return;
    // Rebuild the weekday header row and re-render the days
    wd.innerHTML = Calendar._getWeekdayCells();
    Calendar._renderDays();
    // i18n.js has just put "Not selected" back into the date boxes. This also
    // repeats 'eva:dates' for scripts that weren't listening yet.
    Calendar._updateDisplay();
  }
});
