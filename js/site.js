(function () {
  const C = window.A2ZEE;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const make = (tag, props) => Object.assign(document.createElement(tag), props);

  // Editable content
  $$('[data-eng]').forEach((el) => { el.textContent = C.engagement[el.dataset.eng] || 'To be confirmed'; });
  if (C.engagement.mapUrl) { $('#eng-map').href = C.engagement.mapUrl; $('#eng-map').hidden = false; }
  $$('[data-story]').forEach((el) => { if (C.story[el.dataset.story]) el.textContent = C.story[el.dataset.story]; });
  $$('[data-photo]').forEach((el) => {
    const src = C.photos[el.dataset.photo];
    if (Array.isArray(src)) slideshow(el, src);
    else if (src) el.replaceChildren(make('img', { src, alt: el.dataset.alt }));
    else if ('optional' in el.dataset) el.remove();
  });
  for (let i = 1; i <= C.maxGuests; i++) $('#guests').add(new Option(i === 1 ? '1 Guest' : i + ' Guests', i));

  function slideshow(el, list) {
    const imgs = list.map((src) => make('img', { src, alt: el.dataset.alt }));
    el.replaceChildren(...imgs);
    if (imgs.length < 2) return;
    el.classList.add('slides');
    const dots = make('div', { className: 'dots' });
    imgs.forEach((_, i) => {
      const b = make('button', { type: 'button', ariaLabel: `Show portrait ${i + 1} of ${imgs.length}` });
      b.addEventListener('click', () => { clearInterval(auto); show(i); });
      dots.append(b);
    });
    el.after(dots);
    let now = 0;
    function show(i) {
      now = i;
      imgs.forEach((im, n) => { im.classList.toggle('on', n === i); im.ariaHidden = String(n !== i); });
      Array.from(dots.children).forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    }
    show(0);
    // Choosing a portrait stops the rotation; reduced-motion visitors use the dots only
    const auto = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0
      : setInterval(() => show((now + 1) % imgs.length), 6000);
  }

  // Menu
  const menu = $('#menu-btn'), nav = $('#nav');
  const setMenu = (open) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  // Countdown: 13 Feb 2027, 12:00 in Ghana (UTC+0 all year)
  const target = Date.UTC(2027, 1, 13, 12);
  let timer;
  function tick() {
    const s = Math.floor((target - Date.now()) / 1000);
    if (s <= 0) {
      clearInterval(timer);
      $('#cd-grid').hidden = true;
      $('#cd-title').textContent = 'Forever Has Begun';
      return;
    }
    const two = (n) => String(n).padStart(2, '0');
    $('#cd-d').textContent = Math.floor(s / 86400);
    $('#cd-h').textContent = two(Math.floor(s / 3600) % 24);
    $('#cd-m').textContent = two(Math.floor(s / 60) % 60);
    $('#cd-s').textContent = two(s % 60);
  }
  timer = setInterval(tick, 1000);
  tick();

  // Sending. text/plain avoids a CORS preflight, which Apps Script cannot answer.
  async function send(type, form) {
    const data = Object.fromEntries(new FormData(form));
    const res = await fetch(C.endpoint, { method: 'POST', body: JSON.stringify({ type, ...data }) });
    const out = await res.json();
    if (!res.ok || !out.ok) throw new Error(out.error || 'Request failed');
    return data;
  }
  function wire(form, type, closedText, onSent) {
    const note = $('.form-note', form), btn = $('[type=submit]', form);
    if (!C.endpoint) { note.textContent = closedText; btn.disabled = true; return; }
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      btn.disabled = true;
      note.className = note.className.replace(' error', '');
      note.textContent = 'Sending…';
      try {
        const data = await send(type, form);
        note.textContent = '';
        onSent(data, note);
      } catch (err) {
        note.className += ' error';
        note.textContent = 'Sorry, we could not confirm that this was sent. Please check your connection and try again.';
      } finally {
        btn.disabled = false;
      }
    });
  }

  // RSVP
  const rsvp = $('#rsvp-form'), done = $('#rsvp-done'), extra = $('#attending-only');
  rsvp.addEventListener('change', () => {
    const no = rsvp.elements.attending.value === 'no';
    extra.hidden = no;
    extra.disabled = no; // disabled fields are left out of the submission
  });
  const events = { Engagement: 'the Traditional Engagement on 12 February', Wedding: 'the Wedding Ceremony on 13 February', Both: 'both celebrations on 12 and 13 February' };
  wire(rsvp, 'rsvp', 'Online RSVP opens soon. Please check back shortly.', (d) => {
    const yes = d.attending === 'yes';
    $('h3', done).textContent = yes ? 'Thank You for Confirming' : 'You Will Be Missed';
    $('p', done).textContent = yes
      ? `${d.name}, we have received your RSVP for ${events[d.event]} (${d.guests} ${d.guests === '1' ? 'guest' : 'guests'}).`
      : 'Thank you for letting us know. We hold your love and prayers close to our hearts.';
    rsvp.hidden = true; done.hidden = false; done.focus();
  });
  $('button', done).addEventListener('click', () => { done.hidden = true; rsvp.hidden = false; rsvp.elements.name.focus(); });

  // Guestbook
  const wishes = $('#wishes');
  function showWishes(list) {
    wishes.replaceChildren(...list.map((w) => {
      const a = make('article', { className: 'panel' });
      a.append(make('p', { textContent: `“${w.message}”` }), make('span', { className: 'label', textContent: '— ' + w.name }));
      return a;
    }));
  }
  const guestbook = $('#guestbook-form');
  wire(guestbook, 'wish', 'The guestbook opens soon. Please check back shortly.', (d, note) => {
    guestbook.reset();
    note.textContent = 'Thank you. Your message will appear here once Angela & Zoddah have read it.';
  });
  if (C.endpoint) fetch(C.endpoint).then((r) => r.json()).then((o) => showWishes(o.wishes || [])).catch(() => {});

  // Gallery
  const names = { prewedding: 'Pre-wedding', portraits: 'Couple Portraits', engagement: 'Engagement', wedding: 'Wedding' };
  const grid = $('#gallery-grid'), box = $('#lightbox');
  Object.keys(names).forEach((cat) => {
    const photos = C.gallery.filter((p) => p.category === cat);
    if (!photos.length) {
      const t = make('div', { className: 'tile empty ' + cat });
      t.dataset.cat = cat;
      t.append(make('b', { textContent: names[cat] }), make('span', { textContent: 'Coming soon' }));
      grid.append(t);
    }
    photos.forEach((p) => {
      const b = make('button', { type: 'button', className: 'tile' });
      b.dataset.cat = cat;
      b.append(make('img', { src: p.src, alt: p.alt || names[cat], loading: 'lazy' }));
      b.addEventListener('click', () => {
        Object.assign($('img', box), { src: p.src, alt: p.alt || names[cat] });
        $('p', box).textContent = p.alt || names[cat];
        box.showModal();
      });
      grid.append(b);
    });
  });
  $('#pills').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    $$('button', $('#pills')).forEach((b) => b.setAttribute('aria-pressed', b === btn));
    $$('.tile', grid).forEach((t) => { t.hidden = btn.dataset.filter !== 'all' && t.dataset.cat !== btn.dataset.filter; });
  });
  box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('button')) box.close(); });

  // Music: only ever starts when a guest presses the button
  if (C.music) {
    const btn = $('#music'), audio = new Audio();
    audio.preload = 'none'; audio.loop = true; audio.src = C.music;
    btn.hidden = false;
    btn.addEventListener('click', () => { audio.paused ? audio.play().catch(() => {}) : audio.pause(); });
    const sync = () => {
      btn.setAttribute('aria-pressed', !audio.paused);
      $('span', btn).textContent = audio.paused ? '►' : '❚❚';
      $('b', btn).textContent = audio.paused ? 'Play Our Song' : 'Pause';
    };
    audio.addEventListener('play', sync); audio.addEventListener('pause', sync);
  }
})();
