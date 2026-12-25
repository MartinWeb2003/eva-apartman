/* Eva Apartman — calendar manager (/admin)
 * Talks only to /api/admin/* (netlify/functions/admin.mjs), which checks the
 * sign-in on every request. Dates are 'YYYY-MM-DD' strings throughout, the
 * same format the public calendar reads.
 */
(function () {
  'use strict';

  /* ── Text ──────────────────────────────────────────────────────────── */
  var T = {
    hr: {
      'title': 'Upravljanje kalendarom',
      'signout': 'Odjava',
      'login.title': 'Prijava',
      'login.text': 'Unesite lozinku za uređivanje kalendara rezervacija.',
      'login.password': 'Lozinka',
      'login.show': 'Prikaži',
      'login.hide': 'Sakrij',
      'login.submit': 'Prijavi se',
      'login.busy': 'Prijava…',
      'login.remember': 'Na ovom uređaju ostat ćete prijavljeni 30 dana.',
      'cal.title': 'Kalendar',
      'cal.live': 'Promjene su odmah vidljive na web stranici.',
      'cal.prev': 'Prethodni mjesec',
      'cal.next': 'Sljedeći mjesec',
      'cal.hint': 'Dodirnite slobodan dan za novu rezervaciju ili zauzeti dan za izmjenu.',
      'legend.free': 'Slobodno',
      'legend.booked': 'Zauzeto',
      'legend.off': 'Izvan sezone',
      'status.free': 'slobodno',
      'status.booked': 'zauzeto',
      'status.off': 'izvan sezone',
      'status.arrive': 'dolazak gostiju',
      'status.depart': 'odlazak gostiju',
      'status.turnover': 'odlazak i dolazak',
      'btn.newBooking': '+ Nova rezervacija',
      'btn.addSeason': '+ Dodaj sezonu',
      'upcoming.title': 'Nadolazeće rezervacije',
      'upcoming.empty': 'Nema nadolazećih rezervacija.',
      'past.title': 'Prošle rezervacije',
      'season.title': 'Sezona',
      'season.text': 'Gosti mogu birati datume samo unutar sezone.',
      'season.empty': 'Sezona nije postavljena, pa gosti ne mogu odabrati nijedan datum.',
      'copy.text': 'Za {to}. još nema sezone. Kopirati sezonu, rezervacije i cijene iz {from}. na iste datume u {to}.?',
      'copy.btn': 'Kopiraj iz {from}. u {to}.',
      'copy.done': 'Dodano: {s} sezona, {b} rezervacija i {p} cijena.',
      'prices.title': 'Cijene',
      'prices.text': 'Cijena po noći za razdoblje. Gosti je vide u kalendaru i u procjeni ukupne cijene.',
      'prices.empty': 'Još nema cijena, pa gosti vide samo „od 99 €“ i „cijena na upit“.',
      'prices.gaps': 'Za {n} dana u sezoni još nema cijene (prvi: {date}). Gosti za njih vide „cijena na upit“.',
      'btn.addPrice': '+ Dodaj cijenu',
      'price.new': 'Nova cijena',
      'price.edit': 'Izmjena cijene',
      'price.start': 'Prva noć',
      'price.end': 'Zadnja noć',
      'price.amount': 'Cijena po noći (€)',
      'price.per': '{p} po noći',
      'price.summary': '{n} × {p}',
      'confirm.price': 'Obrisati cijenu?',
      'confirm.price.text': '{range}. Gosti za te dane više neće vidjeti cijenu.',
      'err.price_overlap': 'To se razdoblje preklapa s postojećom cijenom. Skratite ili uredite postojeću.',
      'err.invalid_price': 'Upišite cijenu po noći, npr. 85.',
      'edit': 'Uredi',
      'delete': 'Obriši',
      'save': 'Spremi',
      'saving': 'Spremanje…',
      'cancel': 'Odustani',
      'saved': 'Spremljeno ✓',
      'deleted': 'Obrisano ✓',
      'booking.new': 'Nova rezervacija',
      'booking.edit': 'Izmjena rezervacije',
      'booking.start': 'Dolazak',
      'booking.end': 'Odlazak',
      'season.new': 'Nova sezona',
      'season.edit': 'Izmjena sezone',
      'season.start': 'Početak',
      'season.end': 'Zadnji dan',
      'season.days': '{n} dana',
      'nights.one': 'noć',
      'nights.many': 'noći',
      'note.offseason': 'Napomena: dio ovih datuma je izvan sezone.',
      'confirm.booking': 'Obrisati rezervaciju?',
      'confirm.booking.text': '{range}. Ti će datumi na web stranici ponovno biti slobodni.',
      'confirm.season': 'Obrisati sezonu?',
      'confirm.season.text': '{range}. Gosti tada neće moći birati te datume.',
      'session': 'Na ovom ste uređaju prijavljeni do {date}.',
      'stats.title': 'Statistika',
      'stats.period': 'Razdoblje',
      'stats.30': 'Zadnjih 30 dana',
      'stats.90': 'Zadnjih 90 dana',
      'stats.365': 'Zadnjih godinu dana',
      'stats.text': 'Anonimni brojevi, bez kolačića. Vaši posjeti s ovog uređaja se ne broje.',
      'stats.empty': 'Još nema podataka za ovo razdoblje.',
      'stats.lang': 'Jezik',
      'stats.source': 'Odakle dolaze',
      'stats.total': 'Ukupno',
      'stats.visit': 'Posjeti',
      'stats.dates': 'Odabrani datumi',
      'stats.inquiry': 'Upiti',
      'stats.whatsapp': 'WhatsApp klik',
      'src.direct': 'Izravno / nepoznato',
      'src.search': 'Druge tražilice',
      'src.ai': 'AI asistenti',
      'src.other': 'Druge stranice',
      'err.invalid_date': 'Odaberite oba datuma.',
      'err.end_before_start': 'Drugi datum mora biti nakon prvoga.',
      'err.booking_overlap': 'Ti se datumi preklapaju s postojećom rezervacijom.',
      'err.season_overlap': 'Ta se sezona preklapa s postojećom.',
      'err.not_found': 'Taj je unos u međuvremenu promijenjen. Kalendar je osvježen.',
      'err.wrong_password': 'Pogrešna lozinka. Pokušajte ponovno.',
      'err.signed_out': 'Prijava je istekla. Prijavite se ponovno.',
      'err.not_configured': 'Prijava još nije postavljena na poslužitelju.',
      'err.network': 'Nema veze s poslužiteljem. Provjerite internet i pokušajte ponovno.',
      'err.generic': 'Nešto nije uspjelo. Pokušajte ponovno.'
    },
    en: {
      'title': 'Calendar manager',
      'signout': 'Sign out',
      'login.title': 'Sign in',
      'login.text': 'Enter the password to edit the booking calendar.',
      'login.password': 'Password',
      'login.show': 'Show',
      'login.hide': 'Hide',
      'login.submit': 'Sign in',
      'login.busy': 'Signing in…',
      'login.remember': 'You’ll stay signed in on this device for 30 days.',
      'cal.title': 'Calendar',
      'cal.live': 'Changes show on the website straight away.',
      'cal.prev': 'Previous month',
      'cal.next': 'Next month',
      'cal.hint': 'Tap a free day to add a booking, or a booked day to change it.',
      'legend.free': 'Free',
      'legend.booked': 'Booked',
      'legend.off': 'Off-season',
      'status.free': 'free',
      'status.booked': 'booked',
      'status.off': 'off-season',
      'status.arrive': 'guests arrive',
      'status.depart': 'guests leave',
      'status.turnover': 'guests leave and arrive',
      'btn.newBooking': '+ New booking',
      'btn.addSeason': '+ Add season',
      'upcoming.title': 'Upcoming bookings',
      'upcoming.empty': 'No upcoming bookings.',
      'past.title': 'Past bookings',
      'season.title': 'Season',
      'season.text': 'Guests can only pick dates inside the season.',
      'season.empty': 'No season is set, so guests can’t pick any dates.',
      'copy.text': 'There’s no season for {to} yet. Copy the {from} season, bookings and prices to the same dates in {to}?',
      'copy.btn': 'Copy {from} to {to}',
      'copy.done': 'Added {s} season(s), {b} booking(s) and {p} price(s).',
      'prices.title': 'Prices',
      'prices.text': 'Price per night for a period. Guests see it on the calendar and in the estimated total.',
      'prices.empty': 'No prices yet, so guests only see “from €99” and “price on request”.',
      'prices.gaps': '{n} days in the season have no price yet (first: {date}). Guests see “price on request” for them.',
      'btn.addPrice': '+ Add price',
      'price.new': 'New price',
      'price.edit': 'Edit price',
      'price.start': 'First night',
      'price.end': 'Last night',
      'price.amount': 'Price per night (€)',
      'price.per': '{p} per night',
      'price.summary': '{n} × {p}',
      'confirm.price': 'Delete this price?',
      'confirm.price.text': '{range}. Guests will no longer see a price for these days.',
      'err.price_overlap': 'That period overlaps an existing price. Shorten or edit the existing one.',
      'err.invalid_price': 'Enter the price per night, e.g. 85.',
      'edit': 'Edit',
      'delete': 'Delete',
      'save': 'Save',
      'saving': 'Saving…',
      'cancel': 'Cancel',
      'saved': 'Saved ✓',
      'deleted': 'Deleted ✓',
      'booking.new': 'New booking',
      'booking.edit': 'Edit booking',
      'booking.start': 'Arrival',
      'booking.end': 'Departure',
      'season.new': 'New season',
      'season.edit': 'Edit season',
      'season.start': 'Opens',
      'season.end': 'Last day',
      'season.days': '{n} days',
      'nights.one': 'night',
      'nights.many': 'nights',
      'note.offseason': 'Note: some of these dates are outside the season.',
      'confirm.booking': 'Delete this booking?',
      'confirm.booking.text': '{range}. These dates will show as free on the website again.',
      'confirm.season': 'Delete this season?',
      'confirm.season.text': '{range}. Guests won’t be able to pick these dates.',
      'session': 'You’re signed in on this device until {date}.',
      'stats.title': 'Statistics',
      'stats.period': 'Period',
      'stats.30': 'Last 30 days',
      'stats.90': 'Last 90 days',
      'stats.365': 'Last 12 months',
      'stats.text': 'Anonymous counts, no cookies. Your own visits from this device aren’t counted.',
      'stats.empty': 'No data for this period yet.',
      'stats.lang': 'Language',
      'stats.source': 'Where from',
      'stats.total': 'Total',
      'stats.visit': 'Visits',
      'stats.dates': 'Dates picked',
      'stats.inquiry': 'Enquiries',
      'stats.whatsapp': 'WhatsApp clicks',
      'src.direct': 'Direct / unknown',
      'src.search': 'Other search engines',
      'src.ai': 'AI assistants',
      'src.other': 'Other sites',
      'err.invalid_date': 'Choose both dates.',
      'err.end_before_start': 'The second date must be after the first.',
      'err.booking_overlap': 'Those dates overlap an existing booking.',
      'err.season_overlap': 'That overlaps an existing season.',
      'err.not_found': 'That entry changed in the meantime. The calendar has been refreshed.',
      'err.wrong_password': 'Wrong password. Please try again.',
      'err.signed_out': 'Your session ended. Please sign in again.',
      'err.not_configured': 'Sign-in isn’t set up on the server yet.',
      'err.network': 'Can’t reach the server. Check the internet connection and try again.',
      'err.generic': 'Something went wrong. Please try again.'
    }
  };

  var lang = 'hr';
  try { lang = localStorage.getItem('eva-admin-lang') === 'en' ? 'en' : 'hr'; } catch (e) { /* private mode */ }
  var LOCALE = { hr: 'hr-HR', en: 'en-GB' };

  function t(key, vars) {
    var s = (T[lang][key] !== undefined ? T[lang][key] : T.hr[key]) || key;
    Object.keys(vars || {}).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }

  var $ = function (id) { return document.getElementById(id); };

  /* ── Dates ('YYYY-MM-DD', computed in UTC so time zones never shift a day) ── */
  function parse(s) { var p = s.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function addDays(s, n) { var d = parse(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
  function daysBetween(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }
  function todayIso() { var n = new Date(); return iso(new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()))); }

  function fmt(s, opts) {
    return new Intl.DateTimeFormat(LOCALE[lang], Object.assign({ timeZone: 'UTC' }, opts)).format(parse(s));
  }
  function fmtRange(r) {
    var sameYear = r.start.slice(0, 4) === r.end.slice(0, 4);
    var a = fmt(r.start, sameYear ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' });
    var b = fmt(r.end, { day: 'numeric', month: 'long', year: 'numeric' });
    return a + ' – ' + b;
  }
  function nightsLabel(n) {
    var one = lang === 'hr' ? (n % 10 === 1 && n % 100 !== 11) : n === 1;
    return n + ' ' + t(one ? 'nights.one' : 'nights.many');
  }
  function money(n) {
    return new Intl.NumberFormat(LOCALE[lang], {
      style: 'currency', currency: 'EUR', maximumFractionDigits: n % 1 ? 2 : 0, minimumFractionDigits: n % 1 ? 2 : 0
    }).format(n);
  }

  /* ── State ─────────────────────────────────────────────────────────── */
  var data = { seasons: [], booked: [], prices: [] };
  var cursor = (function () { var n = new Date(); return { y: n.getFullYear(), m: n.getMonth() }; })();
  var editing = null; // { kind: 'booking'|'season'|'price', original: range|null }

  /* Prices cover nights: start = first night, end = last night (inclusive). */
  function priceOn(d) {
    var p = data.prices.find(function (x) { return d >= x.start && d <= x.end; });
    return p ? p.price : null;
  }

  /* ── API ───────────────────────────────────────────────────────────── */
  function api(method, path, body) {
    return fetch('/api/admin/' + path, {
      method: method,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-Eva-Admin': '1' },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (json) {
        if (res.ok) return json;
        var err = new Error(json.error || 'generic');
        err.code = json.error || 'generic';
        err.status = res.status;
        throw err;
      });
    }, function () {
      var err = new Error('network'); err.code = 'network'; throw err;
    });
  }

  function errorText(err) {
    var key = 'err.' + (err && err.code);
    return T[lang][key] ? t(key) : t('err.generic');
  }

  /* ── Views ─────────────────────────────────────────────────────────── */
  function show(view) {
    ['loading', 'login', 'app'].forEach(function (v) { $('view-' + v).hidden = v !== view; });
    $('signout-btn').hidden = view !== 'app';
    $('bottom-bar').hidden = view !== 'app';
    if (view === 'login') setTimeout(function () { $('password').focus(); }, 50);
  }

  function applyText() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.dataset.t); });
    document.querySelectorAll('[data-t-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.dataset.tAria)); });
    $('lang-btn').textContent = lang === 'hr' ? 'EN' : 'HR';
    $('lang-btn').setAttribute('aria-label', lang === 'hr' ? 'English' : 'Hrvatski');
    $('show-pw').textContent = t($('password').type === 'password' ? 'login.show' : 'login.hide');
    document.title = 'Eva Apartman · ' + t('cal.title');
  }

  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  /* ── Calendar ──────────────────────────────────────────────────────── */
  function inSeason(d) { return data.seasons.some(function (s) { return d >= s.start && d <= s.end; }); }
  function bookingOn(d) { return data.booked.find(function (b) { return d >= b.start && d < b.end; }); }

  function status(d) {
    var arrive = data.booked.some(function (b) { return b.start === d; });
    var depart = data.booked.some(function (b) { return b.end === d; });
    var inside = data.booked.some(function (b) { return d > b.start && d < b.end; });
    if (inside) return 'booked';
    if (arrive && depart) return 'turnover';
    if (arrive) return 'arrive';
    if (depart) return 'depart';
    return inSeason(d) ? 'free' : 'off';
  }

  function renderWeekdays() {
    var fmtWd = new Intl.DateTimeFormat(LOCALE[lang], { weekday: 'short', timeZone: 'UTC' });
    var html = '';
    for (var i = 0; i < 7; i++) html += '<span>' + fmtWd.format(new Date(Date.UTC(2024, 0, 1 + i))) + '</span>'; // 1 Jan 2024 = Monday
    $('weekdays').innerHTML = html;
  }

  function renderCalendar() {
    var first = new Date(Date.UTC(cursor.y, cursor.m, 1));
    $('month-label').textContent = new Intl.DateTimeFormat(LOCALE[lang], { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first);
    var grid = $('cal-grid');
    grid.innerHTML = '';
    var offset = (first.getUTCDay() + 6) % 7;
    for (var i = 0; i < offset; i++) {
      var blank = document.createElement('span');
      blank.className = 'day blank';
      grid.appendChild(blank);
    }
    var today = todayIso();
    var days = new Date(Date.UTC(cursor.y, cursor.m + 1, 0)).getUTCDate();
    for (var day = 1; day <= days; day++) {
      var d = iso(new Date(Date.UTC(cursor.y, cursor.m, day)));
      var st = status(d);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day ' + st + (inSeason(d) ? '' : ' off') + (d < today ? ' past' : '') + (d === today ? ' today' : '');
      var price = priceOn(d);
      btn.innerHTML = '<span>' + day + '</span>' + (price !== null ? '<span class="p">' + money(price) + '</span>' : '');
      btn.dataset.date = d;
      btn.setAttribute('aria-label', fmt(d, { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + t('status.' + st) +
        (price !== null ? ', ' + t('price.per', { p: money(price) }) : ''));
      grid.appendChild(btn);
    }
  }

  function onDayTap(d) {
    var b = bookingOn(d);
    if (b) return openEditor('booking', b);
    openEditor('booking', null, { start: d, end: addDays(d, 3) });
  }

  /* ── Lists ─────────────────────────────────────────────────────────── */
  function entryHtml(r, kind, sub) {
    var li = document.createElement('li');
    li.className = 'entry';
    li.innerHTML =
      '<div class="entry-main"><strong></strong><span></span></div>' +
      '<div class="entry-actions">' +
      '<button type="button" class="ghost-btn small-btn" data-edit>' + t('edit') + '</button>' +
      '</div>';
    li.querySelector('strong').textContent = fmtRange(r);
    li.querySelector('.entry-main span').textContent = sub;
    li.querySelector('[data-edit]').addEventListener('click', function () { openEditor(kind, r); });
    return li;
  }

  function renderLists() {
    var today = todayIso();
    var upcoming = data.booked.filter(function (b) { return b.end > today; });
    var past = data.booked.filter(function (b) { return b.end <= today; }).reverse();

    var ul = $('upcoming-list');
    ul.innerHTML = '';
    if (!upcoming.length) ul.innerHTML = '<li class="empty">' + t('upcoming.empty') + '</li>';
    upcoming.forEach(function (b) { ul.appendChild(entryHtml(b, 'booking', nightsLabel(daysBetween(b.start, b.end)))); });

    var pl = $('past-list');
    pl.innerHTML = '';
    past.forEach(function (b) { pl.appendChild(entryHtml(b, 'booking', nightsLabel(daysBetween(b.start, b.end)))); });
    $('past-count').textContent = past.length;
    $('past-wrap').hidden = !past.length;

    var sl = $('season-list');
    sl.innerHTML = '';
    if (!data.seasons.length) sl.innerHTML = '<li class="empty">' + t('season.empty') + '</li>';
    data.seasons.slice().reverse().forEach(function (s) {
      sl.appendChild(entryHtml(s, 'season', t('season.days', { n: daysBetween(s.start, s.end) + 1 })));
    });

    // Prices still in use (finished periods don't matter any more).
    var prl = $('price-list');
    prl.innerHTML = '';
    var current = data.prices.filter(function (p) { return p.end >= today; });
    if (!current.length) prl.innerHTML = '<li class="empty">' + t('prices.empty') + '</li>';
    current.forEach(function (p) { prl.appendChild(entryHtml(p, 'price', t('price.per', { p: money(p.price) }))); });
    renderPriceGaps();

    renderCopyOffer();
  }

  /* Days guests can book (in season, from today on) that have no price. */
  function renderPriceGaps() {
    var today = todayIso(), count = 0, first = null;
    data.seasons.forEach(function (s) {
      for (var d = s.start > today ? s.start : today; d <= s.end; d = addDays(d, 1)) {
        if (priceOn(d) === null) { count++; if (!first || d < first) first = d; }
      }
    });
    var el = $('price-gaps');
    el.hidden = !count || !data.prices.length;
    if (!el.hidden) el.textContent = t('prices.gaps', { n: count, date: fmt(first, { day: 'numeric', month: 'long', year: 'numeric' }) });
  }

  /* Offer "copy last year" when the most recent season is over or this
     year has none, and the next year doesn't exist yet. */
  function copyYears() {
    if (!data.seasons.length) return null;
    var thisYear = new Date().getFullYear();
    var years = data.seasons.map(function (s) { return +s.start.slice(0, 4); });
    var latest = Math.max.apply(null, years);
    var latestSeason = data.seasons.filter(function (s) { return +s.start.slice(0, 4) === latest; })
      .sort(function (a, b) { return a.end < b.end ? 1 : -1; })[0];
    if (latest > thisYear) return null;
    if (latest === thisYear && latestSeason.end >= todayIso()) return null;
    return { from: latest, to: latest + 1 };
  }

  function renderCopyOffer() {
    var y = copyYears();
    $('copy-offer').hidden = !y;
    if (!y) return;
    $('copy-text').textContent = t('copy.text', y);
    $('copy-btn').textContent = t('copy.btn', y);
  }

  function render() {
    renderWeekdays();
    renderCalendar();
    renderLists();
    renderStats();
  }

  /* ── Editor dialog ─────────────────────────────────────────────────── */
  function openEditor(kind, original, preset) {
    editing = { kind: kind, original: original || null };
    var r = original || preset || {};
    $('edit-title').textContent = t(kind + (original ? '.edit' : '.new'));
    $('label-start').textContent = t(kind + '.start');
    $('label-end').textContent = t(kind + '.end');
    $('date-start').value = r.start || '';
    $('date-end').value = r.end || '';
    $('price-field').hidden = kind !== 'price';
    $('price-input').value = kind === 'price' && r.price !== undefined ? r.price : '';
    $('edit-delete').hidden = !original;
    $('edit-error').textContent = '';
    setBusy(false);
    updateSummary();
    $('edit-dialog').showModal();
  }

  function updateSummary() {
    var a = $('date-start').value, b = $('date-end').value;
    var summary = '', note = '';
    if (editing.kind === 'price') {
      // Both ends are nights, so a single night (same date twice) is fine.
      var price = parseFloat($('price-input').value);
      if (a && b && a <= b) {
        var nights = nightsLabel(daysBetween(a, b) + 1);
        summary = price > 0 ? t('price.summary', { n: nights, p: money(price) }) : nights;
      }
    } else if (a && b && a < b) {
      var n = daysBetween(a, b);
      if (editing.kind === 'booking') {
        summary = nightsLabel(n);
        for (var d = a; d < b; d = addDays(d, 1)) { if (!inSeason(d)) { note = t('note.offseason'); break; } }
      } else {
        summary = t('season.days', { n: n + 1 });
      }
    }
    $('edit-summary').textContent = summary;
    $('edit-note').textContent = note;
  }

  function setBusy(busy) {
    $('edit-save').disabled = busy;
    $('edit-delete').disabled = busy;
    $('edit-save').textContent = t(busy ? 'saving' : 'save');
  }

  function submitEditor(e) {
    e.preventDefault();
    var r = { start: $('date-start').value, end: $('date-end').value };
    if (!r.start || !r.end) { $('edit-error').textContent = t('err.invalid_date'); return; }
    var isPrice = editing.kind === 'price';
    if (isPrice ? r.end < r.start : r.end <= r.start) { $('edit-error').textContent = t('err.end_before_start'); return; }
    if (isPrice) {
      r.price = parseFloat(String($('price-input').value).replace(',', '.'));
      if (!(r.price >= 1)) { $('edit-error').textContent = t('err.invalid_price'); $('price-input').focus(); return; }
    }
    var Kind = { booking: 'Booking', season: 'Season', price: 'Price' }[editing.kind];
    var from = editing.original && { start: editing.original.start, end: editing.original.end };
    var body = from
      ? { op: 'update' + Kind, from: from, to: r }
      : Object.assign({ op: 'add' + Kind }, r);
    setBusy(true);
    save(body, t('saved')).then(function () {
      $('edit-dialog').close();
      var d = parse(r.start);
      cursor = { y: d.getUTCFullYear(), m: d.getUTCMonth() };
      renderCalendar();
    }, function (err) {
      setBusy(false);
      $('edit-error').textContent = errorText(err);
    });
  }

  /* ── Delete ────────────────────────────────────────────────────────── */
  function askDelete() {
    var kind = editing.kind, r = editing.original;
    $('edit-dialog').close();
    $('confirm-title').textContent = t('confirm.' + kind);
    $('confirm-text').textContent = t('confirm.' + kind + '.text', { range: fmtRange(r) });
    $('confirm-error').textContent = '';
    $('confirm-ok').disabled = false;
    $('confirm-dialog').showModal();
    $('confirm-ok').onclick = function () {
      $('confirm-ok').disabled = true;
      var op = { booking: 'removeBooking', season: 'removeSeason', price: 'removePrice' }[kind];
      save({ op: op, start: r.start, end: r.end }, t('deleted')).then(function () {
        $('confirm-dialog').close();
      }, function (err) {
        $('confirm-ok').disabled = false;
        $('confirm-error').textContent = errorText(err);
      });
    };
  }

  /* ── Save + load ───────────────────────────────────────────────────── */
  function accept(json) {
    data = { seasons: json.seasons || [], booked: json.booked || [], prices: json.prices || [] };
    render();
    return json;
  }

  function save(body, message) {
    return api('POST', 'data', body).then(function (json) {
      accept(json);
      if (message) toast(message);
      return json;
    }, function (err) {
      if (err.status === 401) { show('login'); $('login-error').textContent = t('err.signed_out'); }
      if (err.code === 'not_found') load();
      throw err;
    });
  }

  /* ── Statistics ────────────────────────────────────────────────────── */
  var stats = null;
  var EVENTS = ['visit', 'dates', 'inquiry', 'whatsapp'];
  var LANG_NAME = { en: 'English', hr: 'Hrvatski', pl: 'Polski', de: 'Deutsch', sl: 'Slovenščina', cs: 'Čeština' };
  var SOURCE_NAME = { google: 'Google', facebook: 'Facebook', instagram: 'Instagram', booking: 'Booking.com', airbnb: 'Airbnb' };

  function statsTable(field, title, name) {
    var groups = {}, total = {};
    stats.rows.forEach(function (r) {
      var g = groups[r[field]] = groups[r[field]] || {};
      g[r.event] = (g[r.event] || 0) + r.n;
      total[r.event] = (total[r.event] || 0) + r.n;
    });
    var table = document.createElement('table');
    table.className = 'stats-table';
    function row(parent, label, values, cls) {
      var tr = parent.insertRow();
      if (cls) tr.className = cls;
      var th = document.createElement('th');
      th.scope = 'row'; th.textContent = label; tr.appendChild(th);
      values.forEach(function (v) { tr.insertCell().textContent = v; });
    }
    var head = table.createTHead().insertRow();
    [title].concat(EVENTS.map(function (e) { return t('stats.' + e); })).forEach(function (text) {
      var th = document.createElement('th');
      th.scope = 'col'; th.textContent = text; head.appendChild(th);
    });
    var body = table.createTBody();
    var counts = function (g) { return EVENTS.map(function (e) { return g[e] || 0; }); };
    Object.keys(groups)
      .sort(function (a, b) { return (groups[b].visit || 0) - (groups[a].visit || 0); })
      .forEach(function (k) { row(body, name(k), counts(groups[k])); });
    row(body, t('stats.total'), counts(total), 'total');
    return table;
  }

  function renderStats() {
    if (!stats) return;
    var box = $('stats-body');
    box.textContent = '';
    if (!stats.rows.length) { box.textContent = t('stats.empty'); return; }
    box.appendChild(statsTable('source', t('stats.source'), function (k) { return SOURCE_NAME[k] || t('src.' + k); }));
    box.appendChild(statsTable('lang', t('stats.lang'), function (k) { return LANG_NAME[k] || k; }));
  }

  function loadStats() {
    return api('GET', 'stats?days=' + $('stats-days').value).then(function (json) {
      stats = json;
      renderStats();
    }, function (err) { stats = null; $('stats-body').textContent = errorText(err); });
  }

  function load() {
    return api('GET', 'data').then(function (json) {
      accept(json);
      if (json.sessionExpires) {
        $('session-note').textContent = t('session', {
          date: new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long' }).format(new Date(json.sessionExpires * 1000))
        });
        $('session-note').dataset.exp = json.sessionExpires;
      }
      show('app');
      // js/track.js: don't count the hosts' own visits on this device.
      try { localStorage.setItem('eva-no-track', '1'); } catch (e) { /* private mode */ }
      loadStats();
    }, function (err) {
      if (err.status === 401) return show('login');
      show('login');
      $('login-error').textContent = errorText(err);
    });
  }

  /* ── Wire up ───────────────────────────────────────────────────────── */
  $('login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var pw = $('password').value;
    if (!pw) return;
    var btn = $('login-btn');
    btn.disabled = true;
    btn.textContent = t('login.busy');
    $('login-error').textContent = '';
    api('POST', 'login', { password: pw }).then(function () {
      $('password').value = '';
      return load();
    }, function (err) {
      $('login-error').textContent = errorText(err);
      $('password').select();
    }).then(function () {
      btn.disabled = false;
      btn.textContent = t('login.submit');
    });
  });

  $('show-pw').addEventListener('click', function () {
    var input = $('password');
    input.type = input.type === 'password' ? 'text' : 'password';
    this.textContent = t(input.type === 'password' ? 'login.show' : 'login.hide');
  });

  $('signout-btn').addEventListener('click', function () {
    api('POST', 'logout').catch(function () {}).then(function () { show('login'); });
  });

  $('lang-btn').addEventListener('click', function () {
    lang = lang === 'hr' ? 'en' : 'hr';
    try { localStorage.setItem('eva-admin-lang', lang); } catch (e) { /* private mode */ }
    applyText();
    if (!$('view-app').hidden) {
      render();
      var exp = $('session-note').dataset.exp;
      if (exp) $('session-note').textContent = t('session', {
        date: new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long' }).format(new Date(exp * 1000))
      });
    }
  });

  $('prev-month').addEventListener('click', function () {
    cursor.m--; if (cursor.m < 0) { cursor.m = 11; cursor.y--; } renderCalendar();
  });
  $('next-month').addEventListener('click', function () {
    cursor.m++; if (cursor.m > 11) { cursor.m = 0; cursor.y++; } renderCalendar();
  });
  $('cal-grid').addEventListener('click', function (e) {
    var btn = e.target.closest('button.day');
    if (btn && btn.dataset.date) onDayTap(btn.dataset.date);
  });

  document.querySelectorAll('[data-action="new-booking"]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      // Start from today, or from the opening day of the next season.
      var today = todayIso();
      var next = data.seasons.find(function (s) { return s.end >= today; });
      var start = next && next.start > today ? next.start : today;
      openEditor('booking', null, { start: start, end: addDays(start, 3) });
    });
  });
  $('add-season').addEventListener('click', function () {
    var y = new Date().getFullYear() + 1;
    openEditor('season', null, { start: y + '-06-01', end: y + '-10-01' });
  });

  // Pre-fill the first stretch of the season that has no price yet.
  $('add-price').addEventListener('click', function () {
    var today = todayIso(), start = null, end = null;
    data.seasons.some(function (s) {
      for (var d = s.start > today ? s.start : today; d <= s.end; d = addDays(d, 1)) {
        if (priceOn(d) !== null) { if (start) return true; continue; }
        if (!start) start = d;
        end = d;
      }
      return !!start;
    });
    if (!start) { start = today; end = addDays(today, 29); }
    openEditor('price', null, { start: start, end: end });
    setTimeout(function () { $('price-input').focus(); }, 50);
  });

  $('stats-days').addEventListener('change', loadStats);

  $('copy-btn').addEventListener('click', function () {
    var y = copyYears();
    if (!y) return;
    var btn = this;
    btn.disabled = true;
    save({ op: 'copyYear', from: y.from, to: y.to }).then(function (json) {
      var r = json.result || {};
      toast(t('copy.done', { s: r.addedSeasons || 0, b: r.addedBookings || 0, p: r.addedPrices || 0 }));
      cursor = { y: y.to, m: 5 };
      renderCalendar();
    }, function (err) { toast(errorText(err)); }).then(function () { btn.disabled = false; });
  });

  $('edit-form').addEventListener('submit', submitEditor);
  $('date-start').addEventListener('input', function () {
    // Keep the stay length when the arrival moves past the departure.
    var a = this.value, b = $('date-end').value;
    var kind = editing && editing.kind;
    var tooEarly = kind === 'price' ? b < a : b <= a;
    if (a && (!b || tooEarly)) $('date-end').value = addDays(a, kind === 'season' ? 120 : kind === 'price' ? 29 : 3);
    updateSummary();
  });
  $('date-end').addEventListener('input', updateSummary);
  $('price-input').addEventListener('input', updateSummary);
  $('edit-cancel').addEventListener('click', function () { $('edit-dialog').close(); });
  $('edit-delete').addEventListener('click', askDelete);
  $('confirm-cancel').addEventListener('click', function () { $('confirm-dialog').close(); });

  applyText();
  load();
})();
