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
    loadOnce('link', { rel: 'stylesheet', href: root + 'assets/css/website-checker.css?v=20261228b' }),
    loadOnce('script', { src: root + 'assets/js/website-checker.js?v=20261228' }),
  ]);

  const sample = [['Book button on first screen', 'Good', 'good'], ['Speed on a phone', 'Slow', 'fix'], ['Reviews on the site', 'Missing', 'bad']];
  const dialog = document.createElement('dialog');
  dialog.className = 'news news-check';
  dialog.setAttribute('aria-labelledby', 'news-title');
  dialog.innerHTML = `
    <button class="news-close" type="button" aria-label="Close">×</button>
    <div class="news-grid">
      <div class="news-side">
        <p class="news-eyebrow">Sample result</p>
        <div class="news-card">
          <div class="news-card-head">
            <div class="chk-ring" style="width:80px;height:80px"><svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="40" class="chk-ring-bg"/><circle cx="48" cy="48" r="40" class="chk-ring-fg chk-fix" stroke-dasharray="171 251" transform="rotate(-90 48 48)"/></svg><span><strong>68</strong><small>out of 100</small></span></div>
            <div><b>Booking score</b><span>15 checks, in seconds</span></div>
          </div>
          <ul class="chk-list">${sample.map(([n, s, t]) => `<li class="chk-row"><span class="chk-dot chk-${t}"></span><span class="chk-name">${n}</span><span class="chk-status chk-${t}">${s}</span></li>`).join('')}</ul>
        </div>
        <p class="news-note">Your 3 most important fixes, written for your type of business.</p>
      </div>
      <div class="news-body">
        <p class="news-eyebrow" style="color:#2fae48">Free booking website checker</p>
        <h2 id="news-title" tabindex="-1" autofocus>Get your booking score in seconds</h2>
        <p>We check speed, booking, prices, reviews and 11 more things, then show you what to fix first.</p>
        <form novalidate>
          <div class="chk-field"><label for="news-site">Your website</label><input id="news-site" name="website" type="text" inputmode="url" autocomplete="url" required placeholder="yourbusiness.com"></div>
          <div class="chk-field"><label for="news-industry">Your business</label><select id="news-industry" name="industry" required><option value="">Choose one</option></select></div>
          <div class="chk-field"><label for="news-email">Your email</label><input id="news-email" name="email" type="email" autocomplete="email" inputmode="email" required placeholder="you@yourbusiness.com" aria-describedby="news-status"></div>
          <input class="news-trap" name="company_fax" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button class="btn" type="submit">Get my free score</button>
          <p class="news-status" id="news-status" role="status"></p>
        </form>
        <div class="news-points"><span>Free</span><span>No card needed</span><span>200+ clients served</span></div>
        <p class="news-small">You’ll also join my newsletter: short tips on getting more bookings. Unsubscribe any time. <a href="${preview ? 'https://www.oyeolaonline.com/privacy' : root + 'privacy'}">Privacy</a></p>
      </div>
    </div>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form'), status = dialog.querySelector('.news-status'), button = form.querySelector('.btn');
  ready.then(() => {
    const select = form.elements.industry;
    (window.oyeolaChecker?.INDUSTRIES || []).forEach(([v, l]) => select.append(new Option(l, v)));
  });

  let auto = false;
  const open = byVisitor => {
    if (dialog.open || document.querySelector('dialog[open]')) return;
    auto = !byVisitor;
    dialog.showModal();
    if (auto) store({ ...read(), seen: Date.now() });
  };
  dialog.querySelector('.news-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  const invalid = (input, message) => { input.setAttribute('aria-invalid', 'true'); status.textContent = message; input.focus(); };

  form.addEventListener('submit', async event => {
    event.preventDefault();
    await ready;
    const C = window.oyeolaChecker;
    const { website, industry, email, company_fax: trap } = form.elements;
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    if (!website.value.trim()) return invalid(website, 'Please enter your website address.');
    if (!industry.value) return invalid(industry, 'Please choose your type of business.');
    if (!C.emailOk(email.value.trim())) return invalid(email, 'Please check your email address.');
    button.disabled = true;
    status.innerHTML = '<span class="chk-loading"><span class="chk-spin"></span>Checking your website. This takes about 20 seconds…</span>';
    try {
      const result = await C.run(website.value.trim(), industry.value, trap.value);
      if (trap.value) { dialog.close(); return; }
      store({ joined: Date.now() });
      try { sessionStorage.setItem('oyeola-check', JSON.stringify(result)); } catch (e) {}
      if (connected) C.save(email.value.trim(), result, 'popup');
      const body = dialog.querySelector('.news-body');
      body.classList.add('news-result');
      body.innerHTML = `
        <p class="news-eyebrow" style="color:#2fae48">Your booking score</p>
        ${C.ring(result.score, 104)}
        <h2 id="news-title" tabindex="-1">${C.esc(C.verdict(result.score))}</h2>
        <h3>Fix these first</h3>
        ${C.fixes(result.fixes)}
        <p style="margin-top:16px">${connected ? 'Your full report is on its way by email. If Klaviyo asks you to confirm, click the link to get it.' : 'Preview: nothing was saved or sent.'}</p>
        <a class="btn" href="${root}website-check">See all 15 results</a>
        <p class="news-small" style="margin-top:12px"><a href="${root}booking-checklist">Open the 10-point booking checklist</a></p>`;
      body.querySelector('h2').focus();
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
