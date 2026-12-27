/* Jimmy & Denise · wedding site
   All interactive behaviour lives here: countdown, navigation,
   scroll reveals and the "Add to calendar" button. */

(function () {
  'use strict';

  /* ── Edit these to change the date or time ──────────────────────
     The rest of the site (countdown, weekday, calendar file) follows.
     Keep the "+00:00" on the end: it is the venue's time zone offset
     from UTC, and it makes the countdown correct for guests abroad. */
  const WEDDING = {
    couple: 'Jimmy & Denise',
    ceremonyStart: '2028-03-23T13:00:00+00:00',
    ceremonyDurationMinutes: 60,
  };
  /* ──────────────────────────────────────────────────────────────── */

  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));

  /* ── Weekday ──
     Shown in the hero so it always matches the date above. */
  function showWeekday() {
    const target = $('[data-weekday]');
    if (!target) return;
    const [year, month, day] = WEDDING.ceremonyStart.slice(0, 10).split('-').map(Number);
    const weekday = new Date(year, month - 1, day).toLocaleDateString(
      document.documentElement.lang || 'en-GB',
      { weekday: 'long' }
    );
    target.textContent = weekday;
  }

  /* ── Countdown ── */
  function initCountdown() {
    const countdown = $('[data-countdown]');
    if (!countdown) return;

    const units = {
      days: $('[data-unit="days"]', countdown),
      hours: $('[data-unit="hours"]', countdown),
      minutes: $('[data-unit="minutes"]', countdown),
      seconds: $('[data-unit="seconds"]', countdown),
    };
    const done = $('[data-countdown-done]');
    const summary = $('[data-countdown-text]');
    const target = new Date(WEDDING.ceremonyStart).getTime();
    let timer;
    let lastSummary = '';

    const pad = (n) => String(n).padStart(2, '0');

    function finish() {
      clearInterval(timer);
      countdown.hidden = true;
      if (done) done.hidden = false;
      if (summary) summary.textContent = 'The wedding has taken place.';
    }

    function update() {
      const remaining = target - Date.now();
      if (remaining <= 0) {
        finish();
        return;
      }

      const total = Math.floor(remaining / 1000);
      const values = {
        days: pad(Math.floor(total / 86400)),
        hours: pad(Math.floor((total % 86400) / 3600)),
        minutes: pad(Math.floor((total % 3600) / 60)),
        seconds: pad(total % 60),
      };

      Object.keys(units).forEach((key) => {
        const el = units[key];
        if (!el || el.textContent === values[key]) return;
        el.textContent = values[key];
        el.classList.remove('is-tick');
        void el.offsetWidth; // restart the tick animation
        el.classList.add('is-tick');
      });

      if (summary) {
        const days = Math.ceil(remaining / 86400000);
        const text = days === 1 ? '1 day to go' : days + ' days to go';
        if (text !== lastSummary) {
          summary.textContent = text;
          lastSummary = text;
        }
      }
    }

    update();
    timer = setInterval(update, 1000);
  }

  /* ── Header and mobile navigation ── */
  function initNavigation() {
    const header = $('[data-header]');
    const toggle = $('[data-nav-toggle]');
    const list = $('[data-nav-list]');
    if (!header || !toggle || !list) return;

    const isOpen = () => list.classList.contains('is-open');

    function setOpen(open) {
      list.classList.toggle('is-open', open);
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('nav-open', open);
    }

    function onScroll() {
      header.classList.toggle('is-scrolled', window.scrollY > 16);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    toggle.addEventListener('click', () => setOpen(!isOpen()));

    list.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820 && isOpen()) setOpen(false);
    });

    /* Highlight the section currently on screen. */
    const links = $$('.nav__link[href^="#"]');
    const linkFor = new Map(links.map((link) => [link.hash.slice(1), link]));
    if (!('IntersectionObserver' in window)) return;

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => link.classList.remove('is-active'));
          const active = linkFor.get(entry.target.id);
          if (active) active.classList.add('is-active');
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    linkFor.forEach((_, id) => {
      const section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  /* ── Scroll reveals ── */
  function initReveals() {
    /* Children of a .stagger group fade in one after another. */
    $$('.stagger').forEach((group) => {
      Array.from(group.children).forEach((child, index) => {
        child.classList.add('reveal');
        child.style.setProperty('--delay', index * 90 + 'ms');
      });
    });

    const elements = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ── Photo lightbox ──
     Each photo links to a larger copy. Without JavaScript the link simply
     opens that copy on its own; with it, the copy opens in a dialog. */
  function initLightbox() {
    const dialog = $('[data-lightbox]');
    const links = $$('[data-photo-zoom]');
    if (!dialog || !links.length || typeof dialog.showModal !== 'function') return;

    const image = $('[data-lightbox-image]', dialog);
    const closeButton = $('[data-lightbox-close]', dialog);

    links.forEach((link) => {
      const thumb = $('img', link);
      link.addEventListener('click', (event) => {
        /* Let "open in new tab" and the like behave normally */
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        image.src = link.href;
        image.alt = thumb ? thumb.alt : '';
        dialog.showModal();
      });
    });

    if (closeButton) {
      closeButton.addEventListener('click', () => dialog.close());
    }

    /* Selecting the dimmed area around the photo closes it too.
       (Escape is built into the dialog element.) */
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

  /* ── Add to calendar (.ics file) ── */
  function initCalendar() {
    const button = $('[data-add-to-calendar]');
    if (!button) return;

    const escapeText = (text) =>
      String(text).trim()
        .replace(/\\/g, '\\\\')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,')
        .replace(/\r?\n/g, '\\n');

    const stamp = (iso) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '');

    button.addEventListener('click', () => {
      const start = new Date(WEDDING.ceremonyStart);
      const end = new Date(start.getTime() + WEDDING.ceremonyDurationMinutes * 60000);
      const text = (selector) => {
        const el = $(selector);
        return el ? el.textContent : '';
      };

      const name = escapeText(text('[data-ics="location-name"]'));
      const address = escapeText(text('[data-ics="location-address"]'));

      const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//' + WEDDING.couple + '//Wedding//EN',
        'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT',
        'UID:' + Date.now() + '@' + WEDDING.couple.replace(/[^a-z]/gi, '').toLowerCase() + '.wedding',
        'DTSTAMP:' + stamp(new Date().toISOString()),
        'DTSTART:' + stamp(WEDDING.ceremonyStart),
        'DTEND:' + stamp(end.toISOString()),
        'SUMMARY:' + escapeText(WEDDING.couple + ' \u2014 wedding ceremony'),
        'LOCATION:' + [name, address].filter(Boolean).join(', '),
        'DESCRIPTION:' + escapeText('Ceremony followed by drinks and a reception at a second venue.'),
        'END:VEVENT',
        'END:VCALENDAR',
      ];

      const blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = WEDDING.couple.replace(/[^a-z]/gi, '').toLowerCase() + '-wedding.ics';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  showWeekday();
  initCountdown();
  initNavigation();
  initReveals();
  initLightbox();
  initCalendar();
})();
