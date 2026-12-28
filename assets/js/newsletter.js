/* Website checker popup. Visitors enter their website, business type and email,
   see their booking score in seconds, and join the newsletter in Klaviyo.
   Klaviyo IDs are public; never put a private Klaviyo key (starts with pk_) in this file. */
(() => {
  const klaviyo = { company: 'WWMzTW', list: 'VWZfHM' };
  const preview = document.documentElement.hasAttribute('data-popup-preview');
  const connected = Boolean(klaviyo.company && klaviyo.list) && !preview;
  if (!connected && !preview) return;
  // Never interrupt someone who is already writing to Oyeola or using the website check.
  if (/\/(contact|website-check|start-here|privacy|booking-checklist|admin|project|configure|smart-match)/.test(location.pathname)) return;

  const root = '/', KEY = 'oyeola-newsletter', MONTH = 2592e6;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const store = value => { try { localStorage.setItem(KEY, JSON.stringify(value)); } catch (e) {} };
  const loadOnce = (tag, attrs) => new Promise(resolve => {
    const selector = tag === 'link' ? `link[href^="${attrs.href.split('?')[0]}"]` : `script[src^="${attrs.src.split('?')[0]}"]`;
    if (document.querySelector(selector)) return resolve();
    const el = Object.assign(document.createElement(tag), attrs);
    el.onload = resolve; el.onerror = resolve; document.head.append(el);
  });
  const ready = Promise.all([
    loadOnce('link', { rel: 'stylesheet', href: root + 'assets/css/website-checker.css?v=20261228c' }),
    loadOnce('script', { src: root + 'assets/js/website-checker.js?v=20261228' }),
  ]);

  const ICONS = {
    salon: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 8L20 19M8.5 16L20 5"/>',
    rental: '<path d="M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6"/>',
    clinic: '<path d="M12 7v10M7 12h10"/><rect x="3" y="3" width="18" height="18" rx="5"/>',
    restaurant: '<path d="M7 3v18M4 3v5a3 3 0 006 0V3M18 21V3c-3 2-4 5-4 9h4"/>',
    shop: '<path d="M5 8h14l-1 13H6zM9 8a3 3 0 016 0"/>',
    other: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  };
  const TILES = [['salon', 'Salon / beauty'], ['rental', 'Holiday rental'], ['clinic', 'Dentist / clinic'],
    ['restaurant', 'Restaurant'], ['shop', 'Online shop'], ['other', 'Other']];
  const brand = `<p class="oyp-brand"><svg viewBox="4 17 144 90" aria-hidden="true"><path transform="translate(4 7)" d="M18 59C18 34 42 22 59 42L79 67C95 87 126 82 126 57C126 33 99 22 81 43L61 68C44 88 18 82 18 59Z" fill="none" stroke="#18d84c" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></svg>OYEOLA ONLINE</p>`;
  const privacy = preview ? 'https://www.oyeolaonline.com/privacy' : root + 'privacy';

  const dialog = document.createElement('dialog');
  dialog.className = 'oyp';
  dialog.setAttribute('aria-labelledby', 'oyp-title');
  dialog.innerHTML = `
    <div class="oyp-box" data-step="1">
      <button class="oyp-close" type="button" aria-label="Close">×</button>
      <div class="oyp-photo">
        <img src="${root}assets/portrait/oyeola-600.webp" alt="Oyekunle Olalekan, founder of Oyeola Online" width="600" height="750" loading="lazy">
        <div class="oyp-chip"><b>68</b><span><strong>Booking score</strong>Sample result</span></div>
      </div>
      <div class="oyp-body">
        <section class="oyp-s1">
          <h2 id="oyp-title" tabindex="-1" autofocus>Is your website losing you bookings?</h2>
          <p class="oyp-sub">Tap your business to check, free.</p>
          <div class="oyp-tiles">${TILES.map(([v, l]) => `<button type="button" data-industry="${v}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[v]}</svg>${l}</button>`).join('')}</div>
          ${brand}<p class="oyp-small">Booking Websites That Work Better · 200+ clients</p>
        </section>
        <section class="oyp-s2" hidden>
          <button class="oyp-back" type="button" aria-label="Back">←</button>
          <img class="oyp-face" src="${root}assets/portrait/oyekunle-olalekan.webp" alt="Oyekunle Olalekan" width="500" height="500" loading="lazy">
          <h2 tabindex="-1">Great. Where do we check?</h2>
          <p class="oyp-sub">Your score shows right here.</p>
          <form novalidate>
            <label for="news-site">Your website</label><input id="news-site" name="website" type="text" inputmode="url" autocomplete="url" required placeholder="yourbusiness.com">
            <label for="news-email">Your email</label><input id="news-email" name="email" type="email" autocomplete="email" inputmode="email" required placeholder="you@yourbusiness.com">
            <input class="oyp-trap" name="company_fax" tabindex="-1" autocomplete="off" aria-hidden="true">
            <button class="oyp-go" type="submit">Get my free score →</button>
            <p class="oyp-status" role="status"></p>
          </form>
          ${brand}<p class="oyp-small">Free. You’ll also get my newsletter with booking tips. Unsubscribe any time. <a href="${privacy}">Privacy</a></p>
        </section>
        <section class="oyp-s3" hidden></section>
      </div>
    </div>`;
  document.body.append(dialog);
  const box = dialog.querySelector('.oyp-box'), form = dialog.querySelector('form'),
    status = dialog.querySelector('.oyp-status'), button = form.querySelector('.oyp-go');
  let industry = '';
  const step = n => {
    box.dataset.step = n;
    [1, 2, 3].forEach(i => { dialog.querySelector('.oyp-s' + i).hidden = i !== n; });
    const heading = dialog.querySelector(`.oyp-s${n} h2`);
    dialog.removeAttribute('aria-labelledby');
    dialog.setAttribute('aria-label', heading.textContent);
    heading.focus();
    box.scrollTop = 0;
  };
  dialog.querySelectorAll('[data-industry]').forEach(tile => tile.addEventListener('click', () => { industry = tile.dataset.industry; step(2); }));
  dialog.querySelector('.oyp-back').addEventListener('click', () => step(1));

  let auto = false;
  const open = byVisitor => {
    if (dialog.open || document.querySelector('dialog[open]')) return;
    auto = !byVisitor;
    ready.then(() => {
      if (dialog.open || document.querySelector('dialog[open]')) return;
      dialog.showModal();
      if (auto) store({ ...read(), seen: Date.now() });
    });
  };
  dialog.querySelector('.oyp-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  const invalid = (input, message) => { input.setAttribute('aria-invalid', 'true'); status.textContent = message; input.focus(); };

  form.addEventListener('submit', async event => {
    event.preventDefault();
    await ready;
    const C = window.oyeolaChecker;
    const { website, email, company_fax: trap } = form.elements;
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    if (!website.value.trim()) return invalid(website, 'Please enter your website address.');
    if (!C.emailOk(email.value.trim())) return invalid(email, 'Please check your email address.');
    button.disabled = true;
    status.innerHTML = '<span class="chk-loading"><span class="chk-spin"></span>Checking your website. This takes about 20 seconds…</span>';
    try {
      const result = await C.run(website.value.trim(), industry, trap.value);
      if (trap.value) { dialog.close(); return; }
      store({ joined: Date.now() });
      try { sessionStorage.setItem('oyeola-check', JSON.stringify(result)); } catch (e) {}
      if (connected) C.save(email.value.trim(), result, 'popup');
      const weak = result.checks.filter(c => c.status !== 'Good' && c.status !== 'Not measured')
        .sort((x, y) => (y.max - y.points) - (x.max - x.points)).slice(0, 3);
      const n = weak.length;
      const title = n ? `${result.score >= 60 ? 'Good start.' : 'Room to grow.'} ${n} quick win${n > 1 ? 's' : ''}.` : 'Strong. No big fixes found.';
      dialog.querySelector('.oyp-s3').innerHTML = `
        ${brand}
        ${C.ring(result.score, 170)}
        <h2 tabindex="-1">${title}</h2>
        <ul>${weak.map(c => `<li><span>${C.esc(c.name)}</span><b class="oyp-${C.esc(c.status.split(' ')[0].toLowerCase())}">${C.esc(c.status)}</b></li>`).join('')}</ul>
        <p class="oyp-sub">${connected ? 'Your full report is on its way to your inbox.' : 'Preview: nothing was saved or sent.'}</p>
        <a class="oyp-go" href="${root}contact">Get a free video review</a>
        <p class="oyp-small"><a href="${root}website-check">See all 15 results and fixes</a></p>`;
      step(3);
      window.oyeolaTrack?.('newsletter_signup', { page: location.pathname });
    } catch (error) {
      button.disabled = false;
      status.innerHTML = `${C.esc(error.message)} Or email <a href="mailto:hello@oyeolaonline.com">hello@oyeolaonline.com</a>.`;
    }
  });

  const footer = document.querySelector('.footer-bottom');
  if (footer) {
    const link = document.createElement('button');
    link.type = 'button'; link.className = 'season-toggle'; link.textContent = 'Free website check';
    link.addEventListener('click', () => open(true));
    footer.append(link);
  }

  // Opens by itself once at most every 30 days: after real reading, or when a mouse heads for the tab bar.
  const past = read();
  if (past.joined || (past.seen && Date.now() - past.seen < MONTH && !preview)) return;
  const started = Date.now();
  const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
  const stop = () => { removeEventListener('scroll', onScroll); document.removeEventListener('mouseout', onLeave); };
  const attempt = wait => { if (Date.now() - started < wait || typing() || document.hidden) return; stop(); open(false); };
  const onScroll = () => { if ((scrollY + innerHeight) / document.documentElement.scrollHeight > .6) attempt(20000); };
  const onLeave = event => { if (!event.relatedTarget && event.clientY <= 0) attempt(12000); };
  addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('mouseout', onLeave);
})();
